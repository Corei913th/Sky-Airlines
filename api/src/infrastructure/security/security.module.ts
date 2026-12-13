import { Global, Module } from '@nestjs/common';
import { HashingService } from './ports/hashing.service';
import { BcryptHashingService } from './bcrypt-hashing.service';

@Global()
@Module({
  providers: [{ provide: HashingService, useClass: BcryptHashingService }],
  exports: [HashingService],
})
export class SecurityModule {}
