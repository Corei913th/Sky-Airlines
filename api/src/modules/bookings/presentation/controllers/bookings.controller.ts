import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { BookingService } from '../../application/booking.service';
import { createBookingSchema } from '../dto/booking.schema';
import type { CreateBookingDto } from '../dto/booking.schema';

// Any signed-in user, and only ever their own bookings. Creating one costs a call to the supplier.
@Controller('bookings')
@UseGuards(ThrottlerGuard)
@Throttle({ default: { limit: 10, ttl: 60_000 } })
export class BookingsController {
  constructor(private readonly bookings: BookingService) {}

  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createBookingSchema)) dto: CreateBookingDto,
  ) {
    return ApiResponse.success(await this.bookings.create(user.id, dto));
  }

  @Get(':id')
  async get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return ApiResponse.success(await this.bookings.get(user.id, id));
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancel(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return ApiResponse.success(await this.bookings.cancel(user.id, id));
  }
}
