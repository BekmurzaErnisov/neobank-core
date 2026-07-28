import { User } from "src/modules/users/entities/user.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity('accounts')
export class Account {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ name: 'account_number', unique: true, length: 16 })
  accountNumber: string

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0.00 })
  balance: string

  @Column({ length: 3 })
  currency: string

  @Column({ name: 'user_id' })
  userId: string

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @DeleteDateColumn({ name: 'delted_at', nullable: true })
  deletedAt: Date
}
