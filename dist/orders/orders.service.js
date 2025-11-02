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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const order_entity_1 = require("./order.entity");
const product_entity_1 = require("../products/product.entity");
const wallets_service_1 = require("../wallets/wallets.service");
const logging_service_1 = require("../common/logging.service");
const enums_1 = require("../common/enums");
const config_1 = require("@nestjs/config");
const stripe_1 = __importDefault(require("stripe"));
let OrdersService = class OrdersService {
    dataSource;
    walletsService;
    config;
    logger;
    stripe = null;
    constructor(dataSource, walletsService, config, logger) {
        this.dataSource = dataSource;
        this.walletsService = walletsService;
        this.config = config;
        this.logger = logger;
        const key = this.config.get('STRIPE_SECRET_KEY');
        if (key)
            this.stripe = new stripe_1.default(key);
    }
    async createOrder(user, dto, idempotencyKey, frontend = 'http://localhost:3000') {
        if (!idempotencyKey)
            throw new common_1.BadRequestException('Idempotency-Key header required');
        return this.dataSource.transaction(async (m) => {
            const product = await m.getRepository(product_entity_1.Product)
                .createQueryBuilder('p')
                .setLock('pessimistic_write')
                .where('p.id = :id', { id: dto.productId })
                .leftJoinAndSelect('p.merchant', 'merchant')
                .getOneOrFail();
            if (!product.isActive || product.availableUnits <= 0)
                throw new common_1.BadRequestException('Out of stock');
            const existing = await m.findOne(order_entity_1.Order, { where: { idempotencyKey } });
            if (existing) {
                this.logger.info('idempotent-order', { idempotencyKey, userId: user.id });
                return existing;
            }
            const order = m.create(order_entity_1.Order, {
                user,
                merchant: product.merchant,
                product,
                amount: product.price,
                paymentMethod: dto.paymentMethod,
                status: enums_1.PaymentStatus.REQUIRES_PAYMENT,
                idempotencyKey,
                createdAt: new Date(),
            });
            await m.save(order);
            this.logger.info('order-created', { orderId: order.id, userId: user.id, productId: product.id, paymentMethod: dto.paymentMethod });
            try {
                await this.walletsService['cacheManager'].set(`order:${order.id}`, { status: order.status }, 60);
            }
            catch (e) { }
            product.availableUnits -= 1;
            await m.save(product);
            try {
                await this.walletsService['cacheManager'].del('products:active');
            }
            catch (e) { }
            try {
                await this.walletsService['cacheManager'].del(`product:${product.id}`);
            }
            catch (e) { }
            if (dto.paymentMethod === enums_1.PaymentMethod.WALLET) {
                await this.walletsService.chargeUserAndCreditMerchant(m, order, user.id, product.merchant.id, order.amount, idempotencyKey);
                order.status = enums_1.PaymentStatus.SUCCEEDED;
                await m.save(order);
                try {
                    await this.walletsService['cacheManager'].del('products:active');
                }
                catch (e) { }
                try {
                    await this.walletsService['cacheManager'].set(`order:${order.id}`, { status: order.status }, 60);
                }
                catch (e) { }
                this.logger.info('order-succeeded-wallet', { orderId: order.id });
                return { order };
            }
            if (!this.stripe)
                throw new common_1.BadRequestException('Payment gateway not configured');
            const session = await this.stripe.checkout.sessions.create({
                mode: 'payment',
                line_items: [{ price_data: { currency: 'usd', product_data: { name: product.name }, unit_amount: Math.round(Number(order.amount) * 100) }, quantity: 1 }],
                success_url: `${frontend}/success?orderId=${order.id}`,
                cancel_url: `${frontend}/cancel?orderId=${order.id}`,
                metadata: { orderId: order.id },
            });
            this.logger.info('stripe-session-created', { orderId: order.id, sessionId: session.id });
            await m.update(order_entity_1.Order, { id: order.id }, { paymentProviderId: session.id, status: enums_1.PaymentStatus.PENDING });
            try {
                await this.walletsService['cacheManager'].set(`order:${order.id}`, { status: enums_1.PaymentStatus.PENDING, checkoutUrl: session.url }, 60);
            }
            catch (e) { }
            return { checkoutUrl: session.url };
        });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource,
        wallets_service_1.WalletsService,
        config_1.ConfigService,
        logging_service_1.LoggingService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map