import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Index } from 'typeorm';
import { Wallet } from './wallet.entity';
import { TxType } from '../common/enums';

@Entity('wallet_transactions')
@Index(['idempotencyKey'], { unique: true })
export class WalletTransaction {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => Wallet, (w: Wallet) => w.transactions) wallet: Wallet;
  @Column({ type: 'enum', enum: TxType }) type: TxType;
  @Column({ type: 'numeric', precision: 18, scale: 2 }) amount: string; // positive number in USD
  @Column({ nullable: true }) metadata?: string;
  @Column() createdAt: Date;
  @Column() idempotencyKey: string;
}
