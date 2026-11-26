import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { RequestWithUser } from '../../common/request-with-user.interface';

@Controller('accounts')
@UseGuards(JwtAuthGuard)
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post()
  create(
    @Body() createAccountDto: CreateAccountDto,
    @Req() req: RequestWithUser,
  ) {
    return this.accountsService.create(createAccountDto, req.user.sub);
  }

  @Get()
  findAll(@Req() req: RequestWithUser) {
    return this.accountsService.findAllByUserId(req.user.sub);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.accountsService.remove(id, req.user.sub);
  }
}
