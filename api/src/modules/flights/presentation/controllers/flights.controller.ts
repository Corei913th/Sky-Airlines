import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { Public } from '@/modules/shared/decorators/public.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { FlightService } from '../../application/flight.service';
import { offerIdSchema, placesSchema, searchSchema } from '../dto/flight.schema';
import type { PlacesDto, SearchDto } from '../dto/flight.schema';

// A search that misses the cache costs one call to the supplier.
const limit = { default: { limit: 20, ttl: 60_000 } };

@Public()
@Controller('flights')
@UseGuards(ThrottlerGuard)
@Throttle(limit)
export class FlightsController {
  constructor(private readonly flights: FlightService) {}

  @Post('search')
  @HttpCode(HttpStatus.OK)
  async search(@Body(new ZodValidationPipe(searchSchema)) dto: SearchDto) {
    return ApiResponse.success(await this.flights.search(dto));
  }

  @Get('offers/:id')
  async offer(@Param('id', new ZodValidationPipe(offerIdSchema)) id: string) {
    return ApiResponse.success(await this.flights.getOffer(id));
  }

  // A page of results asks once per offer shown, to say which ones let the traveller choose a seat.
  @Get('offers/:id/seats')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  async seats(@Param('id', new ZodValidationPipe(offerIdSchema)) id: string) {
    return ApiResponse.success(await this.flights.getSeatMaps(id));
  }

  @Get('offers/:id/baggage')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  async baggage(@Param('id', new ZodValidationPipe(offerIdSchema)) id: string) {
    return ApiResponse.success(await this.flights.getBaggage(id));
  }

  @Get('places')
  async places(@Query(new ZodValidationPipe(placesSchema)) { query }: PlacesDto) {
    return ApiResponse.success(await this.flights.suggestPlaces(query));
  }
}
