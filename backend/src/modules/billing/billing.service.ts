import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Provider } from './entities/provaider.entity';
import { Subscriber } from './entities/subscriber.entity';
import { Account } from '../accounts/entities/account.entity';
import { CheckSubscribeDto } from './dto/check-subscriber.dto';
import { PayBillDto } from './dto/pay-bill.dto';

@Injectable()
export class BillingService {
  constructor (
    @InjectRepository(Provider)
    private readonly providerRepository: Repository<Provider>,
    @InjectRepository(Subscriber)
    private readonly subscriberRepository: Repository<Subscriber>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    private readonly dataSource: DataSource
  ) {}

    async onModuleInit() {
    const providersCount = await this.providerRepository.count();
    if (providersCount === 0) {
      const savedProviders = await this.providerRepository.save([
        this.providerRepository.create({ name: 'MegaCom', category: 'mobile' }),
        this.providerRepository.create({ name: 'Aknet', category: 'internet' }),
        this.providerRepository.create({ name: 'Северэлектро', category: 'utilities' }),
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
    return this.providerRepository.find()
  }

  async checkSubscriber(checkDto: CheckSubscribeDto): Promise<Subscriber> {
    const { providerId, accountNumber } = checkDto
    const subscribe = await this.subscriberRepository.findOne({
      where: { providerId, accountNumber },
    })

    if(!subscribe) {
      throw new NotFoundException('Лицевой счет или абонет не нейден')
    }
    return subscribe
  }

  async payBill(payDto: PayBillDto, userId: string): Promise<any> {
    const { subscriberId, senderAccountId, amount } = payDto
    const payAmount = parseFloat(amount)

    if (payAmount <= 0) {
      throw new BadRequestException('Сумма платежа должна быть больше нуля');
    }

    return this.dataSource.transaction(async (manager) => {
      const account = await manager.findOne(Account, { where: { id: senderAccountId } })
      if (!account) throw new NotFoundException('Счет списания не найден');
      if (account.userId !== userId) throw new BadRequestException('Вы не можете использовать чужуй счет');

      const currentBalance = parseFloat(account.balance)
      if (currentBalance < payAmount) {
        throw new BadRequestException('Недостаточно средств на счете для оплаты услуг');
      }

      const subscriber = await manager.findOne(Subscriber, { where: { id: subscriberId } })
      if (!subscriber) throw new NotFoundException('Абонент для проведения платежа не найден');

      const currentDebt = parseFloat(subscriber.debt)
      const newBalance = (currentBalance - payAmount).toFixed(2)
      const newDebt = (currentDebt - payAmount).toFixed(2)

      account.balance = newBalance
      subscriber.debt = newDebt

      await manager.save(Account, account)
      await manager.save(Subscriber, subscriber)

      return {
        message: 'Платеж успешно проведен',
        amount: payAmount.toFixed(2),
        currency: account.currency,
        remainingDebt: newDebt,
        accountNumber: subscriber.accountNumber,
      }
    })
  }
}
