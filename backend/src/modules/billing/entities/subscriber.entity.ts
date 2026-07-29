import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Provider } from "./provaider.entity";

@Entity('billing_subscriber')
export class Subscriber {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ name: 'account_number', unique: true })
  accountNumber: string

  @Column({ name: 'first_name' })
  firstName: string

  @Column({ name: 'last_name' })
  lastName: string

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.00 })
  debt: string

  @Column({ name: 'provider_id' })
  providerId: string

  @ManyToOne(() => Provider, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'provider_id' })
  provider: Provider
}