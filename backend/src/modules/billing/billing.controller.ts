import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BillingService } from './billing.service';
import { CheckSubscribeDto } from './dto/check-subscriber.dto';
import { PayBillDto } from './dto/pay-bill.dto';
import type { RequestWithUser } from '../../common/request-with-user.interface';

@Controller('billing')
@UseGuards(JwtAuthGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('providers')
  getProviders() {
    return this.billingService.getProviders();
  }

  @Post('check')
  checkSubscriber(@Body() checkSubscribeDto: CheckSubscribeDto) {
    return this.billingService.checkSubscriber(checkSubscribeDto);
  }

  @Post('pay')
  payBill(@Body() payBillDto: PayBillDto, @Req() req: RequestWithUser) {
    return this.billingService.payBill(payBillDto, req.user.sub);
  }
}
