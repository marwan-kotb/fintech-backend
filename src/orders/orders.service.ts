import { Injectable, BadRequestException, Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Order } from './order.entity';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';
import { WalletsService } from '../wallets/wallets.service';
import { LoggingService } from '../common/logging.service';
import { PaymentMethod, PaymentStatus } from '../common/enums';
import { ConfigService } from '@nestjs/config';

import Stripe from 'stripe';

@Injectable()
export class OrdersService {
  private stripe: Stripe | null = null;
  constructor(
    private readonly dataSource: DataSource,
    private readonly walletsService: WalletsService,
    private readonly config: ConfigService,
    private readonly logger: LoggingService,
  ) {
    const key = this.config.get<string>('STRIPE_SECRET_KEY');
  if (key) this.stripe = new Stripe(key);
  }

  async createOrder(user: User, dto: any, idempotencyKey: string, frontend = 'http://localhost:3000') {
    if (!idempotencyKey) throw new BadRequestException('Idempotency-Key header required');

    return this.dataSource.transaction(async (m) => {
      // lock product
      const product = await m.getRepository(Product)
        .createQueryBuilder('p')
        .setLock('pessimistic_write')
        .where('p.id = :id', { id: dto.productId })
        .leftJoinAndSelect('p.merchant', 'merchant')
        .getOneOrFail();

      if (!product.isActive || product.availableUnits <= 0) throw new BadRequestException('Out of stock');

      // idempotency: ensure no order with idempotencyKey exists for this user
      const existing = await m.findOne(Order, { where: { idempotencyKey } });
      if (existing) {
        this.logger.info('idempotent-order', { idempotencyKey, userId: user.id });
        return existing;
      }

      const order = m.create(Order, {
        user,
        merchant: product.merchant,
        product,
        amount: product.price,
        paymentMethod: dto.paymentMethod,
        status: PaymentStatus.REQUIRES_PAYMENT,
        idempotencyKey,
        createdAt: new Date(),
      });
  await m.save(order);
  this.logger.info('order-created', { orderId: order.id, userId: user.id, productId: product.id, paymentMethod: dto.paymentMethod });

  // cache order state for client polling
  try { await this.walletsService['cacheManager'].set(`order:${order.id}`, { status: order.status }, 60); } catch (e) {}

      // decrement stock immediately
      product.availableUnits -= 1;
      await m.save(product);
  // invalidate product caches
  try { await this.walletsService['cacheManager'].del('products:active'); } catch (e) {}
  try { await this.walletsService['cacheManager'].del(`product:${product.id}`); } catch (e) {}

      if (dto.paymentMethod === PaymentMethod.WALLET) {
        await this.walletsService.chargeUserAndCreditMerchant(m, order, user.id, product.merchant.id, order.amount, idempotencyKey);
        order.status = PaymentStatus.SUCCEEDED;
        await m.save(order);
        // invalidate product cache and set order cache
        try { await this.walletsService['cacheManager'].del('products:active'); } catch (e) {}
        try { await this.walletsService['cacheManager'].set(`order:${order.id}`, { status: order.status }, 60); } catch (e) {}
        this.logger.info('order-succeeded-wallet', { orderId: order.id });
        return { order };
      }

      // Gateway flow: create Stripe session outside DB write
      if (!this.stripe) throw new BadRequestException('Payment gateway not configured');

      const session = await this.stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [{ price_data: { currency: 'usd', product_data: { name: product.name }, unit_amount: Math.round(Number(order.amount) * 100) }, quantity: 1 }],
        success_url: `${frontend}/success?orderId=${order.id}`,
        cancel_url: `${frontend}/cancel?orderId=${order.id}`,
        metadata: { orderId: order.id },
      });

      this.logger.info('stripe-session-created', { orderId: order.id, sessionId: session.id });

      await m.update(Order, { id: order.id }, { paymentProviderId: session.id, status: PaymentStatus.PENDING });
  try { await this.walletsService['cacheManager'].set(`order:${order.id}`, { status: PaymentStatus.PENDING, checkoutUrl: session.url }, 60); } catch (e) {}
      return { checkoutUrl: session.url };
    });
  }
}
