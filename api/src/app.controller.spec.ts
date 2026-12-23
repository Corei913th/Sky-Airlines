import { ServiceUnavailableException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './infrastructure/prisma/prisma.service';

describe('AppController', () => {
  let appController: AppController;
  const findFirst = jest.fn();

  beforeEach(async () => {
    findFirst.mockReset();
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService, { provide: PrismaService, useValue: { user: { findFirst } } }],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });

  describe('health', () => {
    it('is healthy when the database answers', async () => {
      findFirst.mockResolvedValue(null);

      await expect(appController.getHealth()).resolves.toBe('API SUCCESSFULLY STARTED !');
    });

    it('answers 503 when the database does not', async () => {
      findFirst.mockRejectedValue(new Error('connection refused'));

      await expect(appController.getHealth()).rejects.toThrow(ServiceUnavailableException);
    });
  });
});
