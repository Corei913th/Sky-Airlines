import {
  Body,
  Controller,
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
  setActiveSchema,
  type SetActiveDto,
  type AdminUsersQuery,
  type ChangeRoleDto,
} from '@sky-airlines/contracts';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { SetActiveHandler } from '../application/commands/set-active.handler';
import { SetRoleHandler } from '../application/commands/set-role.handler';
import { AccountDetailReader } from '../application/queries/account-detail.reader';
import { AccountListReader } from '../application/queries/account-list.reader';

@Controller('admin/users')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminUsersController {
  constructor(
    private readonly accounts: AccountListReader,
    private readonly account: AccountDetailReader,
    private readonly activation: SetActiveHandler,
    private readonly roles: SetRoleHandler,
  ) {}

  @Get()
  async list(@Query(new ZodValidationPipe(adminUsersSchema)) query: AdminUsersQuery) {
    return ApiResponse.success(await this.accounts.read(query));
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    const user = await this.account.read(id);
    if (!user) throw new NotFoundException('User not found');
    return ApiResponse.success(user);
  }

  @Patch(':id/active')
  @HttpCode(HttpStatus.NO_CONTENT)
  async setActive(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(setActiveSchema)) { active }: SetActiveDto,
  ) {
    await this.activation.execute(id, active, user.id);
  }

  @Patch(':id/role')
  @Roles(UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async setRole(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(changeRoleSchema)) { role }: ChangeRoleDto,
  ) {
    await this.roles.execute(id, role, user.id);
  }
}
