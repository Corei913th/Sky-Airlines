import { Controller, Get, Param, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse as SwaggerResponse } from '@nestjs/swagger';
import { UserService } from '../../application/services/user.service';
import type { UserResponseDto } from '../dto/user.schema';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

/**
 * Controller that reads users; changes go through `/admin/users`, which journals them.
 */
@ApiTags('Users')
@Roles(UserRole.SUPER_ADMIN)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * Endpoint for retrieving all users.
   */
  @Get()
  @ApiOperation({ summary: 'Retrieve all users' })
  @SwaggerResponse({ status: HttpStatus.OK, description: 'Users list successfully retrieved.' })
  async findAll(): Promise<UserResponseDto[]> {
    return this.userService.getAllUsers();
  }

  /**
   * Endpoint for retrieving a specific user by identifier.
   */
  @Get(':id')
  @ApiOperation({ summary: 'Retrieve user details by ID' })
  @SwaggerResponse({ status: HttpStatus.OK, description: 'User details found.' })
  @SwaggerResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found.' })
  async findOne(@Param('id') id: string): Promise<UserResponseDto> {
    return this.userService.getUserById(id);
  }
}
