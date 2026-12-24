import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { handleTodoSchema, type HandleTodoDto } from '@sky-airlines/contracts';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { TodoService } from '../../application/services/todo.service';
import { TodoRepository } from '../../domain/repositories/todo.repository';

@Controller('admin/todo')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminTodoController {
  constructor(
    private readonly todos: TodoRepository,
    private readonly todoService: TodoService,
  ) {}

  @Get()
  async list() {
    return ApiResponse.success(await this.todos.findOpen());
  }

  @Post(':bookingId/recheck')
  @HttpCode(HttpStatus.NO_CONTENT)
  recheck(@Param('bookingId') bookingId: string) {
    return this.todoService.recheck(bookingId);
  }

  @Post(':bookingId/handle')
  @HttpCode(HttpStatus.NO_CONTENT)
  handle(
    @Param('bookingId') bookingId: string,
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(handleTodoSchema)) dto: HandleTodoDto,
  ) {
    return this.todoService.handle(bookingId, user.id, dto);
  }
}
