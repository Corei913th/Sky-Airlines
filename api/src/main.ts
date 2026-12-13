import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { ENV } from './config/env';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });
  // Health stays at the root: Docker probes it, and it must not move with the API version.
  app.setGlobalPrefix('api/v1', { exclude: ['health'] });
  app.set('trust proxy', 1);
  app.use(cookieParser());
  app.enableCors({
    origin: ENV.FRONTEND_URL.split(',').map((origin) => origin.trim()),
    credentials: true,
  });

  const port = ENV.PORT || 5000;
  await app.listen(port);
}

void bootstrap();
