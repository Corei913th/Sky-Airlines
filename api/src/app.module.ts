import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { DuffelModule } from './infrastructure/duffel/duffel.module';
import { LoggerModule } from './infrastructure/logger/logger.module';
import { SecurityModule } from './infrastructure/security/security.module';
import { validate } from './config/validation';
import { ENV } from './config/env';
import { MailModule } from './infrastructure/mail/mail.module';
import { RedisModule } from './infrastructure/redis/redis.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { FlightsModule } from './modules/flights/flights.module';
import { PassengersModule } from './modules/passengers/passengers.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { GlobalExceptionFilter } from './modules/shared/errors/global-exceptions-filter';

/**
 * Root application module bootstrapping core infrastructure (Prisma, Duffel, Logger, Security, Redis, Config).
 * Uses static ENV object as configuration factory source.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [() => ENV],
      validate,
    }),
    // Keep a realistic cap so a MaxListenersExceededWarning stays visible instead of hidden (ADR 0002).
    EventEmitterModule.forRoot({ maxListeners: 20, verboseMemoryLeak: true }),
    ScheduleModule.forRoot(),
    LoggerModule,
    PrismaModule,
    RedisModule,
    MailModule,
    DuffelModule,
    SecurityModule,
    UsersModule,
    AuthModule,
    FlightsModule,
    PassengersModule,
    BookingsModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_FILTER, useClass: GlobalExceptionFilter }],
})
export class AppModule {}
