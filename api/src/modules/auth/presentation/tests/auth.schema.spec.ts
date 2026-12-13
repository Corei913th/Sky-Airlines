import { setPasswordSchema } from '../dto/auth.schema';

describe('setPasswordSchema', () => {
  const parse = (password: string) => setPasswordSchema.safeParse({ token: 't', password }).success;

  it('accepts up to 72 bytes', () => {
    expect(parse('a'.repeat(72))).toBe(true);
    expect(parse('é'.repeat(36))).toBe(true);
  });

  it('rejects more than 72 bytes even when there are fewer than 72 characters', () => {
    expect(parse('é'.repeat(37))).toBe(false);
  });

  it('rejects fewer than 8 characters', () => {
    expect(parse('short')).toBe(false);
  });
});
