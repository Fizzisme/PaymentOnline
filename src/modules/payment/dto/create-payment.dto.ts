import { IsNumber, IsString } from 'class-validator';

export class CreatePaymentDto {}

export class CreateMomoDto {
  @IsString()
  partnerCode: string;

  @IsNumber()
  amount: number;

  @IsString()
  orderId: string;

  @IsString()
  orderInfo: string;

  @IsString()
  redirectUrl: string;

  @IsString()
  ipnUrl: string;

  @IsString()
  requestType: string;

  @IsString()
  extraData: string;

  @IsString()
  lang: string;
}
