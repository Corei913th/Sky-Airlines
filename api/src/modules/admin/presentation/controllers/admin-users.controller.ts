import {
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import {
  adminUsersSchema,
  changeRoleSchema,
  type AdminUsersQuery,
  type ChangeRoleDto,
} from '@sky-airlines/contracts';
import { LoggerService } from '@/infrastructure/logger/logger';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { AdminUserRepository } from '../../domain/repositories/admin-user.repository';

@Controller('admin/users')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminUsersController {
  constructor(
    private readonly users: AdminUserRepository,
    private readonly logger: LoggerService,
  ) {}

  @Get()
  async list(@Query(new ZodValidationPipe(adminUsersSchema)) query: AdminUsersQuery) {
    return ApiResponse.success(await this.users.list(query));
  }

  @Patch(':id/role')
  @Roles(UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async setRole(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(changeRoleSchema)) { role }: ChangeRoleDto,
  ) {
    // So that the last super admin cannot lock everyone out.
    if (id === user.id) throw new ForbiddenException('You cannot change your own role');
    // A demoted super admin still holds a token saying otherwise for a few minutes.
    if (!(await this.users.isSuperAdmin(user.id))) throw new ForbiddenException();
    if (role !== UserRole.CLIENT && (await this.users.hasBookings(id))) {
      throw new ConflictException('A customer with bookings cannot join the team');
    }
    if (!(await this.users.setRole(id, role))) throw new NotFoundException('User not found');
    this.logger.info('A role was changed', { by: user.id, of: id, role });
  }
}
