import { Body, Controller, Get, HttpCode, HttpStatus, Post, Put } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { notificationChoicesSchema, type NotificationChoices } from '@sky-airlines/contracts';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { NotificationService } from '../../application/services/notification.service';
import { NotificationSettingRepository } from '../../domain/repositories/notification-setting.repository';

@Controller('admin/notifications')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminNotificationsController {
  constructor(
    private readonly notifications: NotificationService,
    private readonly settings: NotificationSettingRepository,
  ) {}

  @Get()
  async list(@CurrentUser() user: AuthUser) {
    return ApiResponse.success(await this.notifications.of(user.id));
  }

  @Post('seen')
  @HttpCode(HttpStatus.NO_CONTENT)
  seen(@CurrentUser() user: AuthUser) {
    return this.settings.markSeen(user.id);
  }

  @Get('choices')
  async choices(@CurrentUser() user: AuthUser) {
    const { hidden, emailed } = await this.settings.of(user.id);
    return ApiResponse.success({ hidden, emailed });
  }

  @Put('choices')
  @HttpCode(HttpStatus.NO_CONTENT)
  choose(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(notificationChoicesSchema)) choices: NotificationChoices,
  ) {
    return this.settings.choose(user.id, choices);
  }
}
