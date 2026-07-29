import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { XMLParser } from 'fast-xml-parser';
import { Rate } from './entities/rate.entity';

@Injectable()
export class RatesService {
  private readonly logger = new Logger(RatesService.name);

  constructor(
    @InjectRepository(Rate)
    private readonly ratesRepository: Repository<Rate>,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleCron() {
    this.logger.log('🔄 Запуск фонового парсинга курсов валют с сайта НБКР...');
    try {
      const response = await fetch('https://www.nbkr.kg/XML/daily.xml');
      const xmlData = await response.text();

      const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });
      const result = parser.parse(xmlData);

      const rateDate = result.CurrencyRates.Date;
      const currencies = result.CurrencyRates.Currency;

      for (const curr of currencies) {
        const code = curr.ISOCode; // 'USD', 'EUR', 'RUB', 'KZT'
        const value = curr.Value.toString().replace(',', '.');

        if (['USD', 'EUR', 'RUB', 'KZT'].includes(code)) {
          const existingRate = await this.ratesRepository.findOne({
            where: { code, rateDate },
          });

          if (!existingRate) {
            const newRate = this.ratesRepository.create({ code, value, rateDate });
            await this.ratesRepository.save(newRate);
            this.logger.log(`✅ Курс ${code} успешно обновлен: ${value} сом (Дата: ${rateDate})`);
          }
        }
      }
      this.logger.log('🎉 Фоновый парсинг валют НБКР успешно завершен.');
    } catch (error) {
      this.logger.error('❌ Ошибка при парсинге данных с сайта НБКР:', error.message);
    }
  }

  async getCurrentRates(): Promise<Rate[]> {
    return this.ratesRepository.find({
      order: { createdAt: 'DESC' },
      take: 4,
    });
  }
}
