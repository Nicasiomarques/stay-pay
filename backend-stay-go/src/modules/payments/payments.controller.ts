import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  RawBodyRequest,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiExcludeEndpoint,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { HotelScopedUser } from '@common/utils/hotel-access';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Start a payment for a booking (card → hosted checkout, mobile money → push to phone)',
  })
  @ApiResponse({ status: 201, description: '{ payment, booking }' })
  @ApiResponse({
    status: 409,
    description: 'Booking already paid / payment in progress / not payable',
  })
  create(@Body() dto: CreatePaymentDto, @CurrentUser() user: HotelScopedUser) {
    return this.paymentsService.create(user, dto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get a payment (refreshes PENDING payments with the provider)' })
  @ApiResponse({ status: 200, description: '{ payment, booking }' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: HotelScopedUser) {
    return this.paymentsService.findOne(user, id);
  }

  /** Public; authenticated by HMAC-SHA256 of the raw body in `x-staygo-signature`. */
  @Post('webhook/:provider')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  webhook(
    @Param('provider') provider: string,
    @Headers('x-staygo-signature') signature: string | undefined,
    @Req() req: RawBodyRequest<Request>,
  ) {
    // main.ts creates the app with { rawBody: true }, so the exact bytes received are available
    // for JSON/urlencoded bodies. Never re-serialise req.body: that would verify different bytes.
    if (!req.rawBody)
      throw new BadRequestException('Corpo do webhook em falta ou num formato não suportado');
    return this.paymentsService.handleWebhook(provider, req.rawBody, signature);
  }
}
