import { Controller, Get } from '@nestjs/common';
import { RatesService } from './rates.service';

@Controller('rates')
export class RatesController {
  constructor(private readonly reatesService: RatesService) {}

  @Get() 
  getCurrentRates() {
    return this.reatesService.getCurrentRates()
  }
}
