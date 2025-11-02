import { Injectable, BadRequestException, Inject } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Wallet } from './wallet.entity';
import { WalletTransaction } from './wallet-transaction.entity';
import { TxType } from '../common/enums';
import type { Cache } from 'cache-manager';
import { LoggingService } from '../common/logging.service';

@Injectable()
export class WalletsService {
  constructor(
    private readonly dataSource: DataSource,
  @InjectRepository(Wallet) private readonly walletsRepo: Repository<Wallet>,
  @InjectRepository(WalletTransaction) private readonly txRepo: Repository<WalletTransaction>,
  @Inject('CACHE_MANAGER') private readonly cacheManager: Cache,
  private readonly logger: LoggingService,
  ) {}

  async getWalletByUserId(userId: string) {
    return this.walletsRepo.findOne({ where: { user: { id: userId } }, relations: ['user'] });
  }

  // Returns cached balance if present, otherwise reads DB and caches for 10s
  async getBalance(userId: string) {
    try {
      const cached = await this.cacheManager.get<string>(`wallet:${userId}:balance`);
      if (cached) return cached;
    } catch (e) {
      // ignore cache errors
    }
    const wallet = await this.getWalletByUserId(userId);
    const balance = wallet?.balance ?? '0.00';
    try { await this.cacheManager.set(`wallet:${userId}:balance`, balance, 10); } catch (e) {}
    return balance;
  }

  async getTransactions(userId: string, page = 1, pageSize = 20) {
    const wallet = await this.walletsRepo.findOne({ where: { user: { id: userId } } });
    if (!wallet) return [];
    return this.txRepo.find({ where: { wallet: { id: wallet.id } }, order: { createdAt: 'DESC' }, skip: (page - 1) * pageSize, take: pageSize });
  }

  async mutateBalance(userId: string, amount: string, type: TxType, idempotencyKey: string) {
    if (!idempotencyKey) throw new BadRequestException('Idempotency-Key header required');

    return this.dataSource.transaction(async (manager) => {
      // lock wallet row for update
      const wallet = await manager.getRepository(Wallet)
        .createQueryBuilder('w')
        .setLock('pessimistic_write')
        .leftJoinAndSelect('w.user', 'user')
        .where('user.id = :userId', { userId })
        .getOne();

      if (!wallet) throw new BadRequestException('Wallet not found');

      // idempotency check
      const dup = await manager.getRepository(WalletTransaction).findOne({ where: { idempotencyKey } });
      if (dup) {
        this.logger.info('idempotent-wallet-tx', { idempotencyKey, userId });
        return wallet;
      }

      const curr = Number(wallet.balance);
      const delta = Number(amount);
  const next = type === TxType.WITHDRAW ? curr - delta : curr + delta;
      if (next < 0) throw new BadRequestException('Insufficient funds');

      wallet.balance = next.toFixed(2);

      await manager.save(wallet);
      await manager.save(manager.create(WalletTransaction, {
        wallet,
        type,
        amount,
        idempotencyKey,
        createdAt: new Date(),
      }));

      // update cache to new balance (10s)
  try { await this.cacheManager.set(`wallet:${userId}:balance`, wallet.balance, 10); } catch (e) { /* ignore */ }
  this.logger.info('wallet-mutation', { userId, type, amount, idempotencyKey, newBalance: wallet.balance });

      return wallet;
    });
  }

  // Called inside an existing transaction manager. Charges buyer and credits merchant atomically.
  async chargeUserAndCreditMerchant(manager: any, order: any, buyerId: string, merchantId: string, amount: string, idempotencyKey: string) {
    // 1) Lock buyer wallet
    const buyerWallet = await manager.getRepository(Wallet)
      .createQueryBuilder('w')
      .setLock('pessimistic_write')
      .leftJoinAndSelect('w.user', 'user')
      .where('user.id = :buyerId', { buyerId })
      .getOneOrFail();

    // idempotency check - see if transaction exists
    const dup = await manager.getRepository(WalletTransaction).findOne({ where: { idempotencyKey } });
    if (dup) {
      this.logger.info('idempotent-charge', { idempotencyKey, buyerId });
      return;
    }

    const curr = Number(buyerWallet.balance);
    const delta = Number(amount);
    const next = curr - delta;
    if (next < 0) throw new BadRequestException('Insufficient funds');

    buyerWallet.balance = next.toFixed(2);
    await manager.save(buyerWallet);

    // 2) Lock merchant wallet
    const merchantWallet = await manager.getRepository(Wallet)
      .createQueryBuilder('w')
      .setLock('pessimistic_write')
      .leftJoinAndSelect('w.user', 'user')
      .where('user.id = :merchantId', { merchantId })
      .getOneOrFail();

    const merchantCurr = Number(merchantWallet.balance);
    merchantWallet.balance = (merchantCurr + delta).toFixed(2);
    await manager.save(merchantWallet);

    // create transactions: withdraw buyer, earning for merchant
    await manager.save(manager.create(WalletTransaction, {
      wallet: buyerWallet,
      type: TxType.WITHDRAW,
      amount,
      idempotencyKey,
      createdAt: new Date(),
    }));

    await manager.save(manager.create(WalletTransaction, {
      wallet: merchantWallet,
      type: TxType.EARNING,
      amount,
      idempotencyKey: `${idempotencyKey}:merchant`,
      createdAt: new Date(),
    }));

    // update caches
    try { await this.cacheManager.set(`wallet:${buyerId}:balance`, buyerWallet.balance, 10); } catch (e) {}
    try { await this.cacheManager.set(`wallet:${merchantId}:balance`, merchantWallet.balance, 10); } catch (e) {}

    return;
  }
}
