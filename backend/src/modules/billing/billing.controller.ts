import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BillingService } from './billing.service';
import { CheckSubscribeDto } from './dto/check-subscriber.dto';
import { PayBillDto } from './dto/pay-bill.dto';

@Controller('billing')
@UseGuards(JwtAuthGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('providers')
  gerProviders() {
    return this.billingService.getProviders()
  }

  @Post('check')
  checkSubsriber(@Body() checkSubscribeDto: CheckSubscribeDto) {
    return this.billingService.checkSubscriber(checkSubscribeDto)
  }

  @Post('pay')
  payBill(@Body() payBillDto: PayBillDto, @Req() req: any) {
    const userId = req.user.sub
    return this.billingService.payBill(payBillDto, userId)
  }
}
