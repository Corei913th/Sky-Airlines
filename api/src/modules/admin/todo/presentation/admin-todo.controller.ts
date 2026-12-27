import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { handleTodoSchema, type HandleTodoDto } from '@sky-airlines/contracts';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { HandleTodoHandler } from '../application/commands/handle-todo.handler';
import { RecheckBookingHandler } from '../application/commands/recheck-booking.handler';
import { OpenTodosReader } from '../application/queries/open-todos.reader';

@Controller('admin/todo')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminTodoController {
  constructor(
    private readonly todos: OpenTodosReader,
    private readonly rechecking: RecheckBookingHandler,
    private readonly handling: HandleTodoHandler,
  ) {}

  @Get()
  async list() {
    return ApiResponse.success(await this.todos.read());
  }

  @Post(':bookingId/recheck')
  @HttpCode(HttpStatus.NO_CONTENT)
  recheck(@Param('bookingId') bookingId: string) {
    return this.rechecking.execute(bookingId);
  }

  @Post(':bookingId/handle')
  @HttpCode(HttpStatus.NO_CONTENT)
  handle(
    @Param('bookingId') bookingId: string,
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(handleTodoSchema)) dto: HandleTodoDto,
  ) {
    return this.handling.execute(bookingId, user.id, dto);
  }
}
