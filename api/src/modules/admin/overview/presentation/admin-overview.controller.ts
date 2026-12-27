import { Controller, Get, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { adminOverviewSchema } from '@sky-airlines/contracts';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { TodoRepository } from '../../domain/repositories/todo.repository';
import { OverviewReader } from '../application/queries/overview.reader';
import { TotalsReader } from '../application/queries/totals.reader';

@Controller('admin/overview')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminOverviewController {
  constructor(
    private readonly overview: OverviewReader,
    private readonly counters: TotalsReader,
    private readonly todos: TodoRepository,
  ) {}

  @Get()
  async get(@Query(new ZodValidationPipe(adminOverviewSchema)) query: { days: '7' | '30' }) {
    const [figures, open] = await Promise.all([
      this.overview.read(Number(query.days)),
      this.todos.findOpen(),
    ]);
    return ApiResponse.success({ ...figures, toHandle: open.length });
  }

  @Get('totals')
  async totals() {
    return ApiResponse.success(await this.counters.read());
  }
}
