import { UserRole } from '@prisma/client';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  createPassengerSchema,
  updatePassengerSchema,
  type CreatePassengerDto,
  type UpdatePassengerDto,
} from '@sky-airlines/contracts';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { PassengerProfileService } from '../../application/passenger-profile.service';

// Any signed-in user: the JWT guard is global, and the service only ever sees the caller's own profiles.
@Roles(UserRole.CLIENT)
@Controller('passengers')
export class PassengerProfilesController {
  constructor(private readonly profiles: PassengerProfileService) {}

  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createPassengerSchema)) dto: CreatePassengerDto,
  ) {
    return ApiResponse.success(await this.profiles.create(user.id, dto));
  }

  @Get()
  async list(@CurrentUser() user: AuthUser) {
    return ApiResponse.success(await this.profiles.list(user.id));
  }

  @Get(':id')
  async get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return ApiResponse.success(await this.profiles.get(user.id, id));
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updatePassengerSchema)) dto: UpdatePassengerDto,
  ) {
    return ApiResponse.success(await this.profiles.update(user.id, id, dto));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    await this.profiles.remove(user.id, id);
  }
}
