import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type {
  NewPassengerProfile,
  PassengerProfile,
  PassengerProfileChanges,
} from '../../../domain/passenger-profile';
import { PassengerProfileRepository } from '../../../domain/passenger-profile.repository';
import { PassengerProfileMapper } from './mappers/passenger-profile.mapper';

@Injectable()
export class PrismaPassengerProfileRepository implements PassengerProfileRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly profileMapper: PassengerProfileMapper,
  ) {}

  async create(userId: string, data: NewPassengerProfile): Promise<PassengerProfile> {
    const row = await this.prisma.passengerProfile.create({
      data: { userId, ...this.profileMapper.toPersistence(data) },
    });
    return this.profileMapper.toDomain(row);
  }

  async findAllByUser(userId: string): Promise<PassengerProfile[]> {
    const rows = await this.prisma.passengerProfile.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((row) => this.profileMapper.toDomain(row));
  }

  async findOne(userId: string, id: string): Promise<PassengerProfile | null> {
    const row = await this.prisma.passengerProfile.findFirst({ where: { id, userId } });
    return row ? this.profileMapper.toDomain(row) : null;
  }

  async findByIds(userId: string, ids: string[]): Promise<PassengerProfile[]> {
    const rows = await this.prisma.passengerProfile.findMany({
      where: { userId, id: { in: ids } },
    });
    return rows.map((row) => this.profileMapper.toDomain(row));
  }

  // One statement checks the owner and writes: no read-then-write window.
  async update(
    userId: string,
    id: string,
    changes: PassengerProfileChanges,
  ): Promise<PassengerProfile | null> {
    const { count } = await this.prisma.passengerProfile.updateMany({
      where: { id, userId },
      data: this.profileMapper.toPersistence(changes),
    });
    return count === 0 ? null : this.findOne(userId, id);
  }

  async remove(userId: string, id: string): Promise<boolean> {
    const { count } = await this.prisma.passengerProfile.deleteMany({ where: { id, userId } });
    return count > 0;
  }

  countByUser(userId: string): Promise<number> {
    return this.prisma.passengerProfile.count({ where: { userId } });
  }
}
