import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('transactions')
@UseGuards(JwtAuthGuard) 
export class TransactionsController {
  constructor(
    private readonly transactionsService: TransactionsService
  ) {}

  @Post('transfer')
  transfer(@Body() createTransactionDto: CreateTransactionDto, @Req() req: any) {
    const userId = req.user.sub
    return this.transactionsService.transfer(createTransactionDto, userId)
  }

  @Get('history')
  getHistory(@Req() req: any){
    const userId = req.user.sub
    return this.transactionsService.findAllByUserId(userId)
  }
}
