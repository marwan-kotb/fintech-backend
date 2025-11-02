import { DataSource, Repository } from 'typeorm';
import { Wallet } from './wallet.entity';
import { WalletTransaction } from './wallet-transaction.entity';
import { TxType } from '../common/enums';
import type { Cache } from 'cache-manager';
import { LoggingService } from '../common/logging.service';
export declare class WalletsService {
    private readonly dataSource;
    private readonly walletsRepo;
    private readonly txRepo;
    private readonly cacheManager;
    private readonly logger;
    constructor(dataSource: DataSource, walletsRepo: Repository<Wallet>, txRepo: Repository<WalletTransaction>, cacheManager: Cache, logger: LoggingService);
    getWalletByUserId(userId: string): Promise<Wallet | null>;
    getBalance(userId: string): Promise<string>;
    getTransactions(userId: string, page?: number, pageSize?: number): Promise<WalletTransaction[]>;
    mutateBalance(userId: string, amount: string, type: TxType, idempotencyKey: string): Promise<Wallet>;
    chargeUserAndCreditMerchant(manager: any, order: any, buyerId: string, merchantId: string, amount: string, idempotencyKey: string): Promise<void>;
}
