import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { CreateMomoDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import axios from 'axios';
import * as crypto from 'crypto';
@Injectable()
export class PaymentService {
  private readonly accessKey = process.env.MOMO_ACCESS_KEY;
  private readonly secretKey = process.env.MOMO_SECRET_KEY;

  private readonly logger = new Logger(PaymentService.name);

  async createMomo(createMomoDto: CreateMomoDto) {
    if (!this.accessKey || !this.secretKey) {
      throw new InternalServerErrorException(
        'MOMO_ACCESS_KEY hoặc MOMO_SECRET_KEY chưa được cấu hình',
      );
    }

    const requestId = Date.now().toString();
    const orderId = createMomoDto.orderId;
    const amount = createMomoDto.amount;
    const orderInfo = createMomoDto.orderInfo;
    const redirectUrl = createMomoDto.redirectUrl;
    const ipnUrl = createMomoDto.ipnUrl;
    const partnerCode = createMomoDto.partnerCode;
    const extraData = createMomoDto.extraData ?? '';
    const requestType = 'captureWallet';

    const rawSignature =
      `accessKey=${this.accessKey}` +
      `&amount=${amount}` +
      `&extraData=${extraData}` +
      `&ipnUrl=${ipnUrl}` +
      `&orderId=${orderId}` +
      `&orderInfo=${orderInfo}` +
      `&partnerCode=${partnerCode}` +
      `&redirectUrl=${redirectUrl}` +
      `&requestId=${requestId}` +
      `&requestType=${requestType}`;

    const signature = crypto
      .createHmac('sha256', this.secretKey)
      .update(rawSignature)
      .digest('hex');

    const requestBody = {
      partnerCode: partnerCode,
      accessKey: this.accessKey,
      requestId: requestId,
      amount: amount,
      orderId: orderId,
      orderInfo: orderInfo,
      redirectUrl: redirectUrl,
      ipnUrl: ipnUrl,
      partnerName: 'Test Portfolio',
      storeId: 'MomoTestStore',
      extraData: extraData,
      requestType: requestType,
      signature: signature,
      lang: 'vi',
    };

    try {
      const response = await axios.post(
        'https://test-payment.momo.vn/v2/gateway/api/create',
        requestBody,
        {
          headers: { 'Content-Type': 'application/json' },
        },
      );

      return response.data;
    } catch (error) {
      this.logger.error('Lỗi gọi MoMo:', error.response?.data || error.message);
      return error.response?.data || { message: 'Lỗi kết nối MoMo' };
    }
  }

  async handleIpn(data: any) {
    const { signature, ...rest } = data;

    const rawSignature =
      `accessKey=${this.accessKey}` +
      `&amount=${rest.amount}` +
      `&extraData=${rest.extraData}` +
      `&message=${rest.message}` +
      `&orderId=${rest.orderId}` +
      `&orderInfo=${rest.orderInfo}` +
      `&orderType=${rest.orderType}` +
      `&partnerCode=${rest.partnerCode}` +
      `&payType=${rest.payType}` +
      `&requestId=${rest.requestId}` +
      `&responseTime=${rest.responseTime}` +
      `&resultCode=${rest.resultCode}` +
      `&transId=${rest.transId}`;

    const checkSignature = crypto
      .createHmac('sha256', this.secretKey!)
      .update(rawSignature)
      .digest('hex');

    if (checkSignature !== signature) {
      return { message: 'Invalid signature' };
    }

    if (rest.resultCode !== 0) {
      return { message: 'Fail' };
    }

    return { message: 'OK' };
  }

  findAll() {
    return `This action returns all payment`;
  }

  findOne(id: number) {
    return `This action returns a #${id} payment`;
  }

  update(id: number, updatePaymentDto: UpdatePaymentDto) {
    return `This action updates a #${id} payment`;
  }

  remove(id: number) {
    return `This action removes a #${id} payment`;
  }
}
