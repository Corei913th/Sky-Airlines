import { Injectable } from '@nestjs/common';
import type { AdminAuditEntry, AdminAuditQuery, AdminPage } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AuditRepository } from '../../../domain/repositories/audit.repository';
import { AUDIT_INCLUDE, toAuditEntry } from './mappers/audit.mapper';

@Injectable()
export class PrismaAuditRepository implements AuditRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list({
    page,
    perPage,
    q,
    bookingId,
  }: AdminAuditQuery): Promise<AdminPage<AdminAuditEntry>> {
    const where = {
      bookingId,
      author: q ? { email: { contains: q, mode: 'insensitive' as const } } : undefined,
    };
    const [rows, total] = await Promise.all([
      this.prisma.auditEntry.findMany({
        where,
        include: AUDIT_INCLUDE,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.auditEntry.count({ where }),
    ]);
    return { items: rows.map(toAuditEntry), total, pageSize: perPage };
  }
}
