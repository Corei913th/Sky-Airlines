/**
 * Port for file storage implementations.
 */
export abstract class StorageProvider {
  /**
   * Stores content under a key, overwriting whatever was already there.
   *
   * @param key Path-like identifier, e.g. `tickets/ABC123.pdf`.
   * @param content File content.
   * @returns {Promise<void>} Resolves once the content is durably stored.
   */
  abstract store(key: string, content: Buffer): Promise<void>;

  /**
   * Reads back what `store` wrote.
   *
   * @param key The key it was stored under.
   * @returns {Promise<Buffer>} The stored content; rejects if `key` was never stored.
   */
  abstract retrieve(key: string): Promise<Buffer>;
}
