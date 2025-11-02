import { Entity, PrimaryGeneratedColumn, Column, OneToOne, OneToMany } from 'typeorm';
import { User } from '../users/user.entity';
import { WalletTransaction } from './index';

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid') id: string;
  @OneToOne(() => User, (u: User) => u.wallet) user: User;
  @Column({ type: 'numeric', precision: 18, scale: 2, default: 0 }) balance: string; // USD
  @OneToMany(() => WalletTransaction, (tx: WalletTransaction) => tx.wallet) transactions: WalletTransaction[];
}
