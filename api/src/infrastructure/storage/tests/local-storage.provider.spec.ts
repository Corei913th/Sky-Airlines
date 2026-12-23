import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LocalStorageProvider } from '../providers/local-storage.provider';

describe('LocalStorageProvider', () => {
  let root: string;
  let storage: LocalStorageProvider;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'storage-test-'));
    storage = new LocalStorageProvider(root);
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('reads back what it stored, creating subdirectories as needed', async () => {
    await storage.store('tickets/ABC123.pdf', Buffer.from('%PDF-fake'));

    await expect(storage.retrieve('tickets/ABC123.pdf')).resolves.toEqual(Buffer.from('%PDF-fake'));
  });

  it('rejects retrieving a key that was never stored', async () => {
    await expect(storage.retrieve('tickets/missing.pdf')).rejects.toThrow();
  });

  it('rejects a key that tries to escape the storage root', async () => {
    await expect(storage.store('../escape.pdf', Buffer.from('x'))).rejects.toThrow();
    await expect(storage.retrieve('../escape.pdf')).rejects.toThrow();
  });
});
