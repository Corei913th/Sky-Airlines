/** One-way password hashing. */
export abstract class HashingService {
  /** Returns a salted hash of `plain`; `saltRounds` overrides the default cost factor. */
  abstract hash(plain: string, saltRounds?: number): Promise<string>;

  /** Tells whether `plain` matches a hash produced by {@link HashingService.hash}. */
  abstract compare(plain: string, hash: string): Promise<boolean>;
}
