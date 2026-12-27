import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from '../../domain/repositories/user.repository';
import type { UserResponseDto } from '../../presentation/dto/user.schema';
import { UserDtoMapper } from '../mappers/user-dto.mapper';

/**
 * Application service managing User use cases.
 */
@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userDtoMapper: UserDtoMapper,
  ) {}

  /**
   * Retrieves a user by identifier.
   */
  async getUserById(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID '${id}' not found.`);
    }
    return this.userDtoMapper.toResponseDto(user);
  }

  /**
   * Retrieves a user by email address.
   */
  async getUserByEmail(email: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new NotFoundException(`User with email '${email}' not found.`);
    }
    return this.userDtoMapper.toResponseDto(user);
  }

  /**
   * Retrieves all users.
   */
  async getAllUsers(): Promise<UserResponseDto[]> {
    const users = await this.userRepository.findAll();
    return users.map((user) => this.userDtoMapper.toResponseDto(user));
  }
}
