import { Module, type MiddlewareConsumer, type NestModule } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { DuffelModule } from './infrastructure/duffel/duffel.module';
import { LoggingInterceptor } from './infrastructure/logger/interceptors/logging.interceptor';
import { LoggerModule } from './infrastructure/logger/logger.module';
import { SecurityModule } from './infrastructure/security/security.module';
import { validate } from './config/validation';
import { ENV } from './config/env';
import { MailModule } from './infrastructure/mail/mail.module';
import { RedisModule } from './infrastructure/redis/redis.module';
import { StorageModule } from './infrastructure/storage/storage.module';
import { AdminModule } from './modules/admin/admin.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { FlightsModule } from './modules/flights/flights.module';
import { PassengersModule } from './modules/passengers/passengers.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { GlobalExceptionFilter } from './modules/shared/errors/global-exception.filter';
import { rejectNulBytes } from './modules/shared/middleware/reject-nul-bytes';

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
    StorageModule,
    DuffelModule,
    SecurityModule,
    UsersModule,
    AuthModule,
    FlightsModule,
    PassengersModule,
    BookingsModule,
    PaymentsModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(rejectNulBytes).forRoutes('{*path}');
  }
}
