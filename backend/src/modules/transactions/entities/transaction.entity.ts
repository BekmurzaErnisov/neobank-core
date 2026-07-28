import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Account } from '../../accounts/entities/account.entity';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'sender_account_id' })
  senderAccountId: string;

  @ManyToOne(() => Account)
  @JoinColumn({ name: 'sender_account_id' })
  senderAccount: Account;

  @Column({ name: 'receiver_account_id' })
  receiverAccountId: string;

  @ManyToOne(() => Account)
  @JoinColumn({ name: 'receiver_account_id' })
  receiverAccount: Account;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
