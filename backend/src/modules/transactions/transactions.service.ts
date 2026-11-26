import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { Transaction } from './entities/transaction.entity';
import { Account } from '../accounts/entities/account.entity';
import { User } from '../users/entities/user.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { fromTiyins, toTiyins } from '../../common/money';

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

  async transfer(
    dto: CreateTransactionDto,
    userId: string,
  ): Promise<Transaction> {
    const { senderAccountId, receiverAccountNumber, amount } = dto;
    const amountTiyins = toTiyins(amount);

    if (amountTiyins <= 0) {
      throw new BadRequestException('Сумма перевода должна быть больше нуля');
    }

    const savedTransaction = await this.dataSource.transaction(
      async (manager) => {
        // Блокируем оба счёта одним запросом до конца транзакции (SELECT ... FOR UPDATE).
        // Пока мы считаем баланс, параллельный перевод с этого же счёта будет ждать,
        // поэтому одни и те же деньги нельзя списать дважды.
        // Сортировка по id нужна, чтобы два встречных перевода блокировали счета
        // в одинаковом порядке и не ждали друг друга вечно (deadlock).
        const accounts = await manager.find(Account, {
          where: [
            { id: senderAccountId },
            { accountNumber: receiverAccountNumber },
          ],
          order: { id: 'ASC' },
          lock: { mode: 'pessimistic_write' },
        });

        const senderAccount = accounts.find(
          (account) => account.id === senderAccountId,
        );
        const receiverAccount = accounts.find(
          (account) => account.accountNumber === receiverAccountNumber,
        );

        if (!senderAccount) {
          throw new NotFoundException('Счет отправителя не найден');
        }

        if (senderAccount.userId !== userId) {
          throw new ForbiddenException(
            'Вы не можете списывать средства с чужого счета',
          );
        }

        if (!receiverAccount) {
          throw new NotFoundException(
            'Счет получателя с таким номером не найден в банке',
          );
        }

        if (senderAccount.id === receiverAccount.id) {
          throw new BadRequestException(
            'Нельзя перевести деньги на тот же счет',
          );
        }

        if (senderAccount.currency !== receiverAccount.currency) {
          throw new BadRequestException(
            'Переводы между разными валютами временно недоступны',
          );
        }

        const senderBalance = toTiyins(senderAccount.balance);
        if (senderBalance < amountTiyins) {
          throw new BadRequestException(
            'Недостаточно средств на счете списания',
          );
        }

        senderAccount.balance = fromTiyins(senderBalance - amountTiyins);
        receiverAccount.balance = fromTiyins(
          toTiyins(receiverAccount.balance) + amountTiyins,
        );
        await manager.save(Account, [senderAccount, receiverAccount]);

        const transactionRecord = manager.create(Transaction, {
          senderAccountId: senderAccount.id,
          receiverAccountId: receiverAccount.id,
          amount: fromTiyins(amountTiyins),
        });

        return manager.save(Transaction, transactionRecord);
      },
    );

    // Уведомления отправляем только ПОСЛЕ успешного коммита.
    // Если бы они были внутри транзакции и она откатилась,
    // клиент получил бы письмо о переводе, которого не было.
    await this.notifyParticipants(savedTransaction);

    return savedTransaction;
  }

  async findAllByUserId(userId: string): Promise<Transaction[]> {
    // withDeleted: показываем и операции по закрытым (soft delete) счетам
    const userAccounts = await this.accountRepository.find({
      where: { userId },
      withDeleted: true,
    });
    const accountIds = userAccounts.map((account) => account.id);

    if (accountIds.length === 0) {
      return [];
    }

    // Массив в where — это OR: пользователь либо отправитель, либо получатель
    return this.transactionsRepository.find({
      where: [
        { senderAccountId: In(accountIds) },
        { receiverAccountId: In(accountIds) },
      ],
      order: { createdAt: 'DESC' },
    });
  }

  private async notifyParticipants(transaction: Transaction) {
    const sender = await this.findAccountOwner(transaction.senderAccountId);
    const receiver = await this.findAccountOwner(transaction.receiverAccountId);

    if (sender) {
      await this.notificationsService.sendEmail(
        sender.email,
        'Списание средств',
        `С вашего счета списано ${transaction.amount} сом.`,
      );
    }

    if (receiver) {
      await this.notificationsService.sendEmail(
        receiver.email,
        'Поступление средств',
        `На ваш счет поступил перевод на сумму ${transaction.amount} сом.`,
      );
    }
  }

  private async findAccountOwner(accountId: string): Promise<User | null> {
    const account = await this.accountRepository.findOne({
      where: { id: accountId },
      relations: { user: true },
    });
    return account ? account.user : null;
  }
}
