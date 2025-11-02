import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => User) merchant: User;
  @Column() name: string;
  @Column({ type: 'numeric', precision: 18, scale: 2 }) price: string; // USD
  @Column({ type: 'int' }) availableUnits: number;
  @Column({ default: true }) isActive: boolean;
}
