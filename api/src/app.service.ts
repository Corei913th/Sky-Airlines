import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from './infrastructure/prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  getHello(): string {
    return 'Hello World!';
  }

  // One indexed read: it fails when the database is down or the schema is missing.
  async getHealth(): Promise<string> {
    try {
      await this.prisma.user.findFirst({ select: { id: true } });
    } catch {
      throw new ServiceUnavailableException('Database unreachable');
    }
    return 'API SUCCESSFULLY STARTED !';
  }
}
