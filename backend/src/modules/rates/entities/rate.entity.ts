import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('currency_rates')
export class Rate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 3 })
  code: string;

  @Column({ type: 'decimal', precision: 10, scale: 4 })
  value: string;

  @Column({ name: 'rate_date' })
  rateDate: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
