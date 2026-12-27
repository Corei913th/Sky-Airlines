import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '@sky-airlines/contracts';
import { AccountRepository } from '../../domain/account.repository';

@Injectable()
export class SetRoleHandler {
  constructor(private readonly accounts: AccountRepository) {}

  async execute(id: string, role: UserRole, authorId: string): Promise<void> {
    // So that the last super admin cannot lock everyone out.
    if (id === authorId) throw new ForbiddenException('You cannot change your own role');
    // A demoted super admin still holds a token saying otherwise for a few minutes.
    if (!(await this.accounts.isSuperAdmin(authorId))) throw new ForbiddenException();
    if (role !== UserRole.CLIENT && (await this.accounts.hasBookings(id))) {
      throw new ConflictException('A customer with bookings cannot join the team');
    }
    if (!(await this.accounts.setRole(id, role, authorId)))
      throw new NotFoundException('User not found');
  }
}
