import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '@/app.module';
import { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { AbstractRedisService } from '@/infrastructure/redis/abstracts/redis-service';
import { StorageProvider } from '@/infrastructure/storage/abstracts/storage-provider';
import { TicketPdfGenerator } from '@/modules/bookings/domain/ticket-pdf-generator';
import { FlightSupplier } from '@/modules/flights/domain/flight-supplier';
import { PaymentGateway } from '@/modules/payments/domain/payment-gateway';
import { gateway, mailbox, OFFER_ID, SEAT_ID, supplier } from './outside-world';

// ESM-only, and the PDF is faked anyway.
jest.mock('puppeteer', () => ({}));

// Mails and the confirmation follow their request asynchronously.
async function eventually<T>(read: () => T | Promise<T>): Promise<NonNullable<T>> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const value = await read();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('It never happened');
}

describe('A traveller books a flight with a seat and pays', () => {
  const email = `journey.${Date.now()}@example.com`;
  const password = 'Journey-passw0rd!';
  let app: INestApplication<App>;
  let token = '';
  let bookingId = '';

  const api = () => request(app.getHttpServer());
  const get = (path: string) => api().get(`/api/v1${path}`).auth(token, { type: 'bearer' });
  const post = (path: string, body: object = {}) =>
    api().post(`/api/v1${path}`).auth(token, { type: 'bearer' }).send(body);

  beforeAll(async () => {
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
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  it('creates an account and chooses a password from the mailed link', async () => {
    await post('/auth/register', { email, firstName: 'Ada', lastName: 'Lovelace' }).expect(202);
    const mail = await eventually(() => mailbox.find((m) => m.to === email));
    const link = /token=([^\s]+)/.exec(String(mail.text));

    await post('/auth/set-password', { token: link?.[1], password }).expect(204);
    const login = await post('/auth/login', { email, password }).expect(200);
    token = (login.body as { data: { accessToken: string } }).data.accessToken;
  });

  it('sees the offer and its seats at the price the customer pays', async () => {
    const offer = await get(`/flights/offers/${OFFER_ID}`).expect(200);
    const maps = await get(`/flights/offers/${OFFER_ID}/seats`).expect(200);

    expect(offer.body).toMatchObject({ data: { total: { amount: '72156', currency: 'XAF' } } });
    expect(JSON.stringify(maps.body)).toContain('"total":{"currency":"XAF","amount":"14431"}');
  });

  const book = async (total: string, seats: object[]) => {
    const booking = await post('/bookings', {
      offerId: OFFER_ID,
      expectedTotal: { amount: total, currency: 'XAF' },
      contact: { email, phone: '+237677123456' },
      passengers: [
        {
          title: 'MS',
          firstName: 'Ada',
          lastName: 'Lovelace',
          dateOfBirth: '1990-12-31',
          gender: 'FEMALE',
        },
      ],
      seats,
    }).expect(201);
    expect(booking.body).toMatchObject({ data: { status: 'PENDING', total: { amount: total } } });
    return (booking.body as { data: { id: string } }).data.id;
  };

  it('books without a seat, changes their mind, and only the booking with the seat stays', async () => {
    const first = await book('72156', []);
    bookingId = await book('86587', [{ passenger: 0, serviceId: SEAT_ID }]);

    const replaced = await get(`/bookings/${first}`).expect(200);
    expect(replaced.body).toMatchObject({ data: { status: 'CANCELLED' } });
  });

  it('pays, and the flight is ordered with the seat and confirmed', async () => {
    await post(`/bookings/${bookingId}/pay`, { method: 'CARD' }).expect(200);
    await post(`/bookings/${bookingId}/pay/verify`).expect(200);

    const confirmed = await eventually(async () => {
      const { body } = await get(`/bookings/${bookingId}`);
      const { data } = body as { data: { status: string; reference: string } };
      return data.status === 'CONFIRMED' ? data : null;
    });

    expect(confirmed.reference).toBe('JRNY01');
    expect(supplier.createOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        serviceIds: [SEAT_ID],
        total: { amount: '120.00', currency: 'EUR' },
      }),
    );
    await eventually(() => mailbox.filter((m) => m.to === email).length > 1);
  });
});
