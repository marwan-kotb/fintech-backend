import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { Role } from '../common/enums';
import { Wallet } from '../wallets';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) email: string;
  @Column() passwordHash: string;
  @Column({ type: 'enum', enum: Role, default: Role.USER }) role: Role;

  @OneToOne(() => Wallet, (w: Wallet) => w.user, { cascade: true })
  @JoinColumn() wallet: Wallet;
}
 