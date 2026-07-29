import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { DataSource, Repository } from 'typeorm';
import { Account } from '../accounts/entities/account.entity';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,

    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    private readonly dataSource: DataSource,
    private readonly notificationsService: NotificationsService,
  ) {}

  async transfer(createTransactionDto: CreateTransactionDto, userId: string): Promise<Transaction> {
    const { senderAccountId, receiverAccountNumber, amount } = createTransactionDto
    const transferAmount = parseFloat(amount)

    if(transferAmount <= 0 ) {
      throw new BadRequestException('Сумма перевода должна быть больше нуля')

    }

    return this.dataSource.transaction(async (manager) => {
      const senderAccount = await manager.findOne(Account, { where: { id: senderAccountId } })
      if(!senderAccount) {
        throw new BadRequestException('Счет отправителя не найден')
      }

      if(senderAccount.userId !== userId) {
        throw new BadRequestException('Вы не можете списывать средства с чужого счета')
      }

      const receiverAccount = await manager.findOne(Account, { where : { accountNumber: receiverAccountNumber } })
      if(!receiverAccount) {
        throw new NotFoundException('Счет получателя с таким номером не найден в банке')
      }

      if (senderAccount.id === receiverAccount.id) {
        throw new BadRequestException('Счет получателя с таким номером не найден в банке')
      }

      if(senderAccount.currency !== receiverAccount.currency) {
        throw new BadRequestException('Переводы между разными валютами временно недоступны')
      }

      const currentSenderBalance = parseFloat(senderAccount.balance)
      if (currentSenderBalance < transferAmount) {
        throw new BadRequestException('Недостаточно средств на счете списания')
      }

      const newSenderBalance = (currentSenderBalance - transferAmount).toFixed(2)
      const newReceiverBAlance = (parseFloat(receiverAccount.balance) + transferAmount).toFixed(2)
      
      senderAccount.balance = newSenderBalance
      receiverAccount.balance = newReceiverBAlance
      await manager.save(Account, senderAccount)
      await manager.save(Account, receiverAccount)

      const transactionRecord = manager.create(Transaction, {
        senderAccountId: senderAccount.id,
        receiverAccountId: receiverAccount.id,
        amount: amount,
      })

      const savedTransaction = await manager.save(Transaction, transactionRecord)

      this.notificationsService.sendEmail(
        'sender@bank.kg',
        'Списание средств',
        `С вашего счета спсано ${amount} сомов.`
      )

      this.notificationsService.sendSms(
        '+996555112233',
        `Neobank: Вам поступил перевод на сумму ${amount} сомов.`
      )

      return savedTransaction
    })
  }

    async findAllByUserId(userId: string): Promise<Transaction[]> {
    // Просто находим все транзакции в базе данных. 
    // На этапе MVP этого более чем достаточно для вывода ленты операций.
    return this.transactionsRepository.find({
      order: { createdAt: 'DESC' }, // Сначала новые
    });
  }

}
