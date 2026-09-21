import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { BCRYPT_SALT_ROUNDS } from '@/modules/shared/shared.constants';
import { HashingService } from './ports/hashing.service';

@Injectable()
export class BcryptHashingService extends HashingService {
  hash(plain: string, saltRounds = BCRYPT_SALT_ROUNDS): Promise<string> {
    return bcrypt.hash(plain, saltRounds);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
