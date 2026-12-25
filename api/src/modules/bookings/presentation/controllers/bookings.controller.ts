import { UserRole } from '@prisma/client';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { createBookingSchema, type CreateBookingDto } from '@sky-airlines/contracts';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { BookingService } from '../../application/booking.service';
import { TicketPdfService } from '../../application/ticket-pdf.service';

// Any signed-in user, and only ever their own bookings. Creating one costs a call to the supplier;
// reading is cheap and the confirmation page polls it.
const WRITE = { default: { limit: 10, ttl: 60_000 } };
const READ = { default: { limit: 60, ttl: 60_000 } };

@Roles(UserRole.CLIENT)
@Controller('bookings')
@UseGuards(ThrottlerGuard)
export class BookingsController {
  constructor(
    private readonly bookings: BookingService,
    private readonly ticketPdf: TicketPdfService,
  ) {}

  @Post()
  @Throttle(WRITE)
  async create(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createBookingSchema)) dto: CreateBookingDto,
  ) {
    return ApiResponse.success(await this.bookings.create(user.id, dto));
  }

  @Get()
  @Throttle(READ)
  async list(@CurrentUser() user: AuthUser) {
    return ApiResponse.success(await this.bookings.list(user.id));
  }

  @Get(':id')
  @Throttle(READ)
  async get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return ApiResponse.success(await this.bookings.get(user.id, id));
  }

  @Post(':id/cancel')
  @Throttle(WRITE)
  @HttpCode(HttpStatus.OK)
  async cancel(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return ApiResponse.success(await this.bookings.cancel(user.id, id));
  }

  // Personal data behind a bearer token: never cached, and never sniffed as anything but a PDF.
  @Get(':id/ticket.pdf')
  @Throttle(READ)
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async ticket(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<StreamableFile> {
    const pdf = await this.ticketPdf.get(user.id, id);
    return new StreamableFile(pdf, {
      type: 'application/pdf',
      disposition: 'attachment; filename="ticket.pdf"',
    });
  }
}
