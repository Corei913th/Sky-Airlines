import { Injectable, NotFoundException } from '@nestjs/common';
import { AccountRepository } from '../../domain/account.repository';

@Injectable()
export class SetActiveHandler {
  constructor(private readonly accounts: AccountRepository) {}

  async execute(id: string, active: boolean, authorId: string): Promise<void> {
    if (!(await this.accounts.setActive(id, active, authorId)))
      throw new NotFoundException('User not found');
  }
}
