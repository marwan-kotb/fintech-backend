"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const typeorm_2 = require("@nestjs/typeorm");
const wallet_entity_1 = require("./wallet.entity");
const wallet_transaction_entity_1 = require("./wallet-transaction.entity");
const enums_1 = require("../common/enums");
const logging_service_1 = require("../common/logging.service");
let WalletsService = class WalletsService {
    dataSource;
    walletsRepo;
    txRepo;
    cacheManager;
    logger;
    constructor(dataSource, walletsRepo, txRepo, cacheManager, logger) {
        this.dataSource = dataSource;
        this.walletsRepo = walletsRepo;
        this.txRepo = txRepo;
        this.cacheManager = cacheManager;
        this.logger = logger;
    }
    async getWalletByUserId(userId) {
        return this.walletsRepo.findOne({ where: { user: { id: userId } }, relations: ['user'] });
    }
    async getBalance(userId) {
        try {
            const cached = await this.cacheManager.get(`wallet:${userId}:balance`);
            if (cached)
                return cached;
        }
        catch (e) {
        }
        const wallet = await this.getWalletByUserId(userId);
        const balance = wallet?.balance ?? '0.00';
        try {
            await this.cacheManager.set(`wallet:${userId}:balance`, balance, 10);
        }
        catch (e) { }
        return balance;
    }
    async getTransactions(userId, page = 1, pageSize = 20) {
        const wallet = await this.walletsRepo.findOne({ where: { user: { id: userId } } });
        if (!wallet)
            return [];
        return this.txRepo.find({ where: { wallet: { id: wallet.id } }, order: { createdAt: 'DESC' }, skip: (page - 1) * pageSize, take: pageSize });
    }
    async mutateBalance(userId, amount, type, idempotencyKey) {
        if (!idempotencyKey)
            throw new common_1.BadRequestException('Idempotency-Key header required');
        return this.dataSource.transaction(async (manager) => {
            const wallet = await manager.getRepository(wallet_entity_1.Wallet)
                .createQueryBuilder('w')
                .setLock('pessimistic_write')
                .leftJoinAndSelect('w.user', 'user')
                .where('user.id = :userId', { userId })
                .getOne();
            if (!wallet)
                throw new common_1.BadRequestException('Wallet not found');
            const dup = await manager.getRepository(wallet_transaction_entity_1.WalletTransaction).findOne({ where: { idempotencyKey } });
            if (dup) {
                this.logger.info('idempotent-wallet-tx', { idempotencyKey, userId });
                return wallet;
            }
            const curr = Number(wallet.balance);
            const delta = Number(amount);
            const next = type === enums_1.TxType.WITHDRAW ? curr - delta : curr + delta;
            if (next < 0)
                throw new common_1.BadRequestException('Insufficient funds');
            wallet.balance = next.toFixed(2);
            await manager.save(wallet);
            await manager.save(manager.create(wallet_transaction_entity_1.WalletTransaction, {
                wallet,
                type,
                amount,
                idempotencyKey,
                createdAt: new Date(),
            }));
            try {
                await this.cacheManager.set(`wallet:${userId}:balance`, wallet.balance, 10);
            }
            catch (e) { }
            this.logger.info('wallet-mutation', { userId, type, amount, idempotencyKey, newBalance: wallet.balance });
            return wallet;
        });
    }
    async chargeUserAndCreditMerchant(manager, order, buyerId, merchantId, amount, idempotencyKey) {
        const buyerWallet = await manager.getRepository(wallet_entity_1.Wallet)
            .createQueryBuilder('w')
            .setLock('pessimistic_write')
            .leftJoinAndSelect('w.user', 'user')
            .where('user.id = :buyerId', { buyerId })
            .getOneOrFail();
        const dup = await manager.getRepository(wallet_transaction_entity_1.WalletTransaction).findOne({ where: { idempotencyKey } });
        if (dup) {
            this.logger.info('idempotent-charge', { idempotencyKey, buyerId });
            return;
        }
        const curr = Number(buyerWallet.balance);
        const delta = Number(amount);
        const next = curr - delta;
        if (next < 0)
            throw new common_1.BadRequestException('Insufficient funds');
        buyerWallet.balance = next.toFixed(2);
        await manager.save(buyerWallet);
        const merchantWallet = await manager.getRepository(wallet_entity_1.Wallet)
            .createQueryBuilder('w')
            .setLock('pessimistic_write')
            .leftJoinAndSelect('w.user', 'user')
            .where('user.id = :merchantId', { merchantId })
            .getOneOrFail();
        const merchantCurr = Number(merchantWallet.balance);
        merchantWallet.balance = (merchantCurr + delta).toFixed(2);
        await manager.save(merchantWallet);
        await manager.save(manager.create(wallet_transaction_entity_1.WalletTransaction, {
            wallet: buyerWallet,
            type: enums_1.TxType.WITHDRAW,
            amount,
            idempotencyKey,
            createdAt: new Date(),
        }));
        await manager.save(manager.create(wallet_transaction_entity_1.WalletTransaction, {
            wallet: merchantWallet,
            type: enums_1.TxType.EARNING,
            amount,
            idempotencyKey: `${idempotencyKey}:merchant`,
            createdAt: new Date(),
        }));
        try {
            await this.cacheManager.set(`wallet:${buyerId}:balance`, buyerWallet.balance, 10);
        }
        catch (e) { }
        try {
            await this.cacheManager.set(`wallet:${merchantId}:balance`, merchantWallet.balance, 10);
        }
        catch (e) { }
        return;
    }
};
exports.WalletsService = WalletsService;
exports.WalletsService = WalletsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_2.InjectRepository)(wallet_entity_1.Wallet)),
    __param(2, (0, typeorm_2.InjectRepository)(wallet_transaction_entity_1.WalletTransaction)),
    __param(3, (0, common_1.Inject)('CACHE_MANAGER')),
    __metadata("design:paramtypes", [typeorm_1.DataSource,
        typeorm_1.Repository,
        typeorm_1.Repository, Object, logging_service_1.LoggingService])
], WalletsService);
//# sourceMappingURL=wallets.service.js.map