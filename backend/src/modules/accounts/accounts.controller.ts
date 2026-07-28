import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('accounts')
@UseGuards(JwtAuthGuard)
export class AccountsController {
  constructor(
    private readonly accountsService: AccountsService
  ) {}

  @Post() 
  create(@Body() createAccountDto: CreateAccountDto, @Req() req: any) {
    const userId = req.user.sub
    return this.accountsService.create(createAccountDto, userId)
  }

  @Get() 
  findAll(@Req() req: any) {
    const userId = req.user.sub
    return this.accountsService.findAllByUserId(userId)
  }

    @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.sub
    return this.accountsService.remove(id, userId);
  }


}
