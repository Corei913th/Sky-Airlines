import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { UserRole } from '@prisma/client';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '@/app.module';
import { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AbstractRedisService } from '@/infrastructure/redis/abstracts/redis-service';
import { StorageProvider } from '@/infrastructure/storage/abstracts/storage-provider';
import { TicketPdfGenerator } from '@/modules/bookings/domain/ticket-pdf-generator';
import { FlightSupplier } from '@/modules/flights/domain/flight-supplier';
import { PaymentGateway } from '@/modules/payments/domain/payment-gateway';
import { gateway, mailbox, supplier } from './outside-world';

// ESM-only, and the PDF is faked anyway.
jest.mock('puppeteer', () => ({}));

/** The real application on the test database, with the outside world replaced, set up like `main.ts`. */
export async function startApp(): Promise<NestExpressApplication> {
  const nothing = jest.fn().mockResolvedValue(null);
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(FlightSupplier)
    .useValue(supplier)
    .overrideProvider(PaymentGateway)
    .useValue(gateway)
    .overrideProvider(AbstractMailService)
    .useValue({
      isAvailable: () => true,
      sendMail: (mail: (typeof mailbox)[number]) => Promise.resolve(void mailbox.push(mail)),
    })
    .overrideProvider(AbstractRedisService)
    .useValue({ get: nothing, set: nothing, del: nothing, exists: nothing })
    .overrideProvider(TicketPdfGenerator)
    .useValue({ generate: jest.fn().mockResolvedValue(Buffer.from('%PDF')) })
    .overrideProvider(StorageProvider)
    .useValue({ store: nothing, retrieve: nothing })
    .compile();
  const app = module.createNestApplication<NestExpressApplication>({ rawBody: true });
  app.setGlobalPrefix('api/v1', { exclude: ['health'] });
  app.set('trust proxy', 1);
  app.use(cookieParser());
  // Listening once: simultaneous requests must hit one server.
  await app.listen(0);
  return app;
}

let visitor = 0;

/**
 * Requests as someone holding `token` (or nobody). Each one comes from a new address unless `address` is given, so the
 * rate limit only bites in the test that is about it.
 */
export function client(app: NestExpressApplication, token = '', address?: string) {
  const from = () => address ?? `10.${(visitor >> 8) & 255}.${visitor++ & 255}.1`;
  const headers = () => ({
    'X-Forwarded-For': from(),
    ...(token && { Authorization: `Bearer ${token}` }),
  });
  const server = app.getHttpServer();
  return {
    get: (path: string) => request(server).get(`/api/v1${path}`).set(headers()),
    post: (path: string, body: object | string = {}) =>
      request(server).post(`/api/v1${path}`).set(headers()).send(body),
    put: (path: string, body: object) =>
      request(server).put(`/api/v1${path}`).set(headers()).send(body),
    patch: (path: string, body: object) =>
      request(server).patch(`/api/v1${path}`).set(headers()).send(body),
    delete: (path: string) => request(server).delete(`/api/v1${path}`).set(headers()),
  };
}

/** Mails and confirmations follow their request asynchronously: waits up to 5 seconds for `read` to answer. */
export async function eventually<T>(read: () => T | Promise<T>): Promise<NonNullable<T>> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const value = await read();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('It never happened');
}

/** Creates an account through the public routes and the mailed link, and gives back how to use it. */
export async function signUp(app: NestExpressApplication, name: string) {
  const email = `${name}.${Date.now()}@example.com`;
  const password = 'Journey-passw0rd!';
  await client(app).post('/auth/register', { email, firstName: 'Ada' }).expect(202);
  const mail = await eventually(() => mailbox.find((m) => m.to === email));
  const link = /token=([^\s]+)/.exec(String(mail.text))?.[1] ?? '';
  await client(app).post('/auth/set-password', { token: link, password }).expect(204);
  const login = await client(app).post('/auth/login', { email, password }).expect(200);
  const { accessToken } = (login.body as { data: { accessToken: string } }).data;
  return { email, password, link, token: accessToken };
}

/** A new account given a team role in the database, signed in through the staff door. */
export async function staffMember(app: NestExpressApplication, name: string, role: UserRole) {
  const account = await signUp(app, name);
  const { email, password } = account;
  await app.get(PrismaService).user.update({ where: { email }, data: { role } });
  const login = await client(app).post('/auth/admin/login', { email, password }).expect(200);
  return { ...account, token: (login.body as { data: { accessToken: string } }).data.accessToken };
}

/**
 * Runs `send` ten times at the same moment. The database connections are opened first: on a cold pool the requests
 * queue behind each other, and a race stays hidden.
 */
export async function atOnce<T>(app: NestExpressApplication, send: (i: number) => T) {
  const tenTimes = <R>(call: (i: number) => R) => Array.from({ length: 10 }, (_, i) => call(i));
  await Promise.all(
    tenTimes(() => client(app).post('/auth/refresh').set('Cookie', 'refresh_token=none')),
  );
  return Promise.all(tenTimes(send));
}
