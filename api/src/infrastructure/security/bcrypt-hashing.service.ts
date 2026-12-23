import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { HashingService } from './ports/hashing.service';

const BCRYPT_SALT_ROUNDS = 10;

@Injectable()
export class BcryptHashingService extends HashingService {
  hash(plain: string, saltRounds = BCRYPT_SALT_ROUNDS): Promise<string> {
    return bcrypt.hash(plain, saltRounds);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
