import { Global, Module } from '@nestjs/common';
import { ENV } from '@/config/env';
import { StorageProvider } from './abstracts/storage-provider';
import { LocalStorageProvider } from './providers/local-storage.provider';

/**
 * Global infrastructure module providing file storage across the application.
 */
@Global()
@Module({
  providers: [
    {
      provide: StorageProvider,
      useFactory: () => new LocalStorageProvider(ENV.STORAGE_LOCAL_PATH),
    },
  ],
  exports: [StorageProvider],
})
export class StorageModule {}
