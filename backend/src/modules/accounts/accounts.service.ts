import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Account } from './entities/account.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(Account)
    private readonly accountsRepository: Repository<Account>
  ) {}

  async create(createAccountDto: CreateAccountDto, userId: string): Promise<Account> {
    const accountNumber = this.generateAccountNumber()

    const newAccount = this.accountsRepository.create({
      accountNumber,
      currency: createAccountDto.currency,
      userId,
      balance: '10000.00'
    })

    return this.accountsRepository.save(newAccount)
  }

  async findAllByUserId(userId: string): Promise<Account[]> {
    return this.accountsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    })
  }

  async remove(id: string, userId: string): Promise<void> {
    const account = await this.accountsRepository.findOne({ where: { id } })

    if (!account) {
      throw new NotFoundException('Счет не найден')
    }

    if (String(account.userId).trim() !== String(userId).trim()) {
      throw new BadRequestException('Вы не можете удалить чужой счет')
    }

    if (parseFloat(account.balance) !== 0) {
      throw new BadRequestException('Нельзя закрыть счет с ненулевым балансом. Сначала преведите деньги')
    }

    await this.accountsRepository.softDelete(id)
  }

  private generateAccountNumber(): string {
    let result = ''
    for (let i = 0; i < 16; i++) {
      result += Math.floor(Math.random() * 10).toString()
    }
    return result
  }

}
