import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('app_logs')
export class AppLog {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() level: string;
  @Column() message: string;
  @Column('jsonb', { nullable: true }) meta?: any;
  @Column() createdAt: Date;
}
