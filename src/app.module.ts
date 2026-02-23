import { Module } from '@nestjs/common';
import { PaymentModule } from './modules/payment/payment.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PaymentModule],
})
export class AppModule {}
