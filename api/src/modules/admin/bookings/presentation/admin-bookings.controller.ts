import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Param,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { adminBookingsSchema, type AdminBookingsQuery } from '@sky-airlines/contracts';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { TicketPdfService } from '../../../bookings/application/ticket-pdf.service';
import { BookingDetailReader } from '../application/queries/booking-detail.reader';
import { BookingListReader } from '../application/queries/booking-list.reader';
import { DestinationsReader } from '../application/queries/destinations.reader';

@Controller('admin/bookings')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminBookingsController {
  constructor(
    private readonly bookings: BookingListReader,
    private readonly booking: BookingDetailReader,
    private readonly airports: DestinationsReader,
    private readonly ticketPdf: TicketPdfService,
  ) {}

  @Get()
  async list(@Query(new ZodValidationPipe(adminBookingsSchema)) query: AdminBookingsQuery) {
    return ApiResponse.success(await this.bookings.read(query));
  }

  @Get('destinations')
  async destinations() {
    return ApiResponse.success(await this.airports.read());
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return ApiResponse.success(await this.find(id));
  }

  @Get(':id/ticket.pdf')
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async ticket(@Param('id') id: string): Promise<StreamableFile> {
    const { customer } = await this.find(id);
    return new StreamableFile(await this.ticketPdf.get(customer.id, id), {
      type: 'application/pdf',
      disposition: 'attachment; filename="ticket.pdf"',
    });
  }

  private async find(id: string) {
    const found = await this.booking.read(id);
    if (!found) throw new NotFoundException('Booking not found');
    return found;
  }
}
