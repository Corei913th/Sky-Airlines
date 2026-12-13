import { dirname, join, resolve } from 'node:path';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import type { StorageProvider } from '../abstracts/storage-provider';

/**
 * Disk implementation of the abstract StorageProvider, rooted at `root`. Built with a plain
 * constructor (not `@Injectable()`): a `string` constructor param can't be autowired by Nest,
 * so `storage.module.ts` constructs it itself via `useFactory`.
 */
export class LocalStorageProvider implements StorageProvider {
  constructor(private readonly root: string) {}

  async store(key: string, content: Buffer): Promise<void> {
    const path = this.toPath(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
  }

  async retrieve(key: string): Promise<Buffer> {
    return readFile(this.toPath(key));
  }

  private toPath(key: string): string {
    if (key.includes('..')) throw new Error('Invalid storage key');
    return resolve(join(this.root, key));
  }
}
