import { Module } from '@nestjs/common';
import { PassengerProfileService } from './application/passenger-profile.service';
import { PassengerProfileRepository } from './domain/passenger-profile.repository';
import { PassengerProfileMapper } from './infrastructure/persistence/prisma/mappers/passenger-profile.mapper';
import { PrismaPassengerProfileRepository } from './infrastructure/persistence/prisma/prisma-passenger-profile.repository';
import { PassengerProfilesController } from './presentation/controllers/passenger-profiles.controller';

@Module({
  controllers: [PassengerProfilesController],
  providers: [
    PassengerProfileMapper,
    PassengerProfileService,
    { provide: PassengerProfileRepository, useClass: PrismaPassengerProfileRepository },
  ],
  exports: [PassengerProfileService],
})
export class PassengersModule {}
