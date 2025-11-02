import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Index } from 'typeorm';
import { User } from '../users/user.entity';
import { Product } from '../products/product.entity';
import { PaymentMethod, PaymentStatus } from '../common/enums';

@Entity('orders')
@Index(['idempotencyKey'], { unique: true })
export class Order {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => User) user: User;
  @ManyToOne(() => User) merchant: User;
  @ManyToOne(() => Product) product: Product;
  @Column({ type: 'numeric', precision: 18, scale: 2 }) amount: string;
  @Column({ type: 'enum', enum: PaymentMethod }) paymentMethod: PaymentMethod;
  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.REQUIRES_PAYMENT }) status: PaymentStatus;
  @Column({ nullable: true }) paymentProviderId?: string; // stripe checkout/session/payment intent id
  @Column() createdAt: Date;
  @Column() idempotencyKey: string;
}
