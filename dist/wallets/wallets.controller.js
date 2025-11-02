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
exports.WalletsController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const wallets_service_1 = require("./wallets.service");
const amount_dto_1 = require("./dto/amount.dto");
const transactions_query_dto_1 = require("./dto/transactions.query.dto");
const enums_1 = require("../common/enums");
let WalletsController = class WalletsController {
    svc;
    constructor(svc) {
        this.svc = svc;
    }
    async getWallet(req) {
        const userId = req.user.userId;
        const cached = await this.svc['cacheManager']?.get?.(`wallet:${userId}:balance`);
        if (cached)
            return { balance: cached };
        const wallet = await this.svc.getWalletByUserId(userId);
        return { balance: wallet?.balance ?? '0.00' };
    }
    async getTransactions(req, q) {
        const userId = req.user.userId;
        return this.svc.getTransactions(userId, q.page, q.pageSize);
    }
    async deposit(req, dto) {
        const userId = req.user.userId;
        const idem = req.headers['idempotency-key'] || req.headers['Idempotency-Key'];
        if (!idem)
            throw new common_1.BadRequestException('Idempotency-Key header required');
        return this.svc.mutateBalance(userId, dto.amount, enums_1.TxType.DEPOSIT, String(idem));
    }
    async withdraw(req, dto) {
        const userId = req.user.userId;
        const idem = req.headers['idempotency-key'] || req.headers['Idempotency-Key'];
        if (!idem)
            throw new common_1.BadRequestException('Idempotency-Key header required');
        return this.svc.mutateBalance(userId, dto.amount, enums_1.TxType.WITHDRAW, String(idem));
    }
};
exports.WalletsController = WalletsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "getWallet", null);
__decorate([
    (0, common_1.Get)('transactions'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, transactions_query_dto_1.TransactionsQueryDto]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "getTransactions", null);
__decorate([
    (0, common_1.Post)('deposit'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, amount_dto_1.AmountDto]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "deposit", null);
__decorate([
    (0, common_1.Post)('withdraw'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, amount_dto_1.AmountDto]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "withdraw", null);
exports.WalletsController = WalletsController = __decorate([
    (0, common_1.Controller)('wallet'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __metadata("design:paramtypes", [wallets_service_1.WalletsService])
], WalletsController);
//# sourceMappingURL=wallets.controller.js.map