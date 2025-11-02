import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('payment_events')
export class PaymentEvent {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() provider: 'stripe';
  @Column() providerEventId: string;
  @Column() orderId: string;
  @Column() type: string;
  @Column('jsonb') payload: any;
  @Column() createdAt: Date;
}
