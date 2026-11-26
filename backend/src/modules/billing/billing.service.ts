import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { fromTiyins, toTiyins } from '../../common/money';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Provider } from './entities/provaider.entity';
import { Subscriber } from './entities/subscriber.entity';
import { Account } from '../accounts/entities/account.entity';
import { CheckSubscribeDto } from './dto/check-subscriber.dto';
import { PayBillDto } from './dto/pay-bill.dto';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(Provider)
    private readonly providerRepository: Repository<Provider>,
    @InjectRepository(Subscriber)
    private readonly subscriberRepository: Repository<Subscriber>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    private readonly dataSource: DataSource,
  ) {}

  async onModuleInit() {
    const providersCount = await this.providerRepository.count();
    if (providersCount === 0) {
      const savedProviders = await this.providerRepository.save([
        this.providerRepository.create({ name: 'MegaCom', category: 'mobile' }),
        this.providerRepository.create({ name: 'Aknet', category: 'internet' }),
        this.providerRepository.create({
          name: 'Северэлектро',
          category: 'utilities',
        }),
      ]);

      const megacom = savedProviders[0];
      const aknet = savedProviders[1];
      const electro = savedProviders[2];

      await this.subscriberRepository.save([
        this.subscriberRepository.create({
          accountNumber: '0555112233',
          firstName: 'Асан',
          lastName: 'Усенов',
          debt: '450.00',
          providerId: megacom.id,
        }),
        this.subscriberRepository.create({
          accountNumber: '10029384',
          firstName: 'Елена',
          lastName: 'Петрова',
          debt: '1200.00',
          providerId: aknet.id,
        }),
        this.subscriberRepository.create({
          accountNumber: '99887766',
          firstName: 'Бакыт',
          lastName: 'Алиев',
          debt: '680.50',
          providerId: electro.id,
        }),
      ]);
    }
  }

  async getProviders(): Promise<Provider[]> {
    return this.providerRepository.find();
  }

  async checkSubscriber(checkDto: CheckSubscribeDto): Promise<Subscriber> {
    const { providerId, accountNumber } = checkDto;
    const subscribe = await this.subscriberRepository.findOne({
      where: { providerId, accountNumber },
    });

    if (!subscribe) {
      throw new NotFoundException('Лицевой счет или абонент не найден');
    }
    return subscribe;
  }

  async payBill(payDto: PayBillDto, userId: string) {
    const { subscriberId, senderAccountId, amount } = payDto;
    const payTiyins = toTiyins(amount);

    if (payTiyins <= 0) {
      throw new BadRequestException('Сумма платежа должна быть больше нуля');
    }

    return this.dataSource.transaction(async (manager) => {
      // Блокируем счёт и абонента, чтобы два одновременных платежа
      // не прочитали один и тот же баланс (та же логика, что в переводах)
      const account = await manager.findOne(Account, {
        where: { id: senderAccountId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!account) throw new NotFoundException('Счет списания не найден');
      if (account.userId !== userId) {
        throw new ForbiddenException('Вы не можете использовать чужой счет');
      }

      const subscriber = await manager.findOne(Subscriber, {
        where: { id: subscriberId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!subscriber)
        throw new NotFoundException('Абонент для проведения платежа не найден');

      const balance = toTiyins(account.balance);
      const debt = toTiyins(subscriber.debt);

      if (balance < payTiyins) {
        throw new BadRequestException(
          'Недостаточно средств на счете для оплаты услуг',
        );
      }

      // Без этой проверки долг уходил в минус
      if (payTiyins > debt) {
        throw new BadRequestException('Сумма платежа больше задолженности');
      }

      account.balance = fromTiyins(balance - payTiyins);
      subscriber.debt = fromTiyins(debt - payTiyins);

      await manager.save(Account, account);
      await manager.save(Subscriber, subscriber);

      return {
        message: 'Платеж успешно проведен',
        amount: fromTiyins(payTiyins),
        currency: account.currency,
        remainingDebt: subscriber.debt,
        accountNumber: subscriber.accountNumber,
      };
    });
  }
}
