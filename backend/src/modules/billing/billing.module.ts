import { Module } from '@nestjs/common';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Provider } from './entities/provaider.entity';
import { Subscriber } from './entities/subscriber.entity';
import { Account } from '../accounts/entities/account.entity';
import { AuthModule } from '../auth/auth.module';
import { AccountsModule } from '../accounts/accounts.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Provider, Subscriber, Account]),
    AuthModule,
    AccountsModule,
  ],
  
  providers: [BillingService],
  controllers: [BillingController]
})
export class BillingModule {}
