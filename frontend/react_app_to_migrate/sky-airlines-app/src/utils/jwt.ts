
import type { User } from "@/features/users/schemas/userSchema";

export function decodeJwt<T = unknown>(token: string): T | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split("")
        .map((c) => `%${("00" + c.charCodeAt(0).toString(16)).slice(-2)}`)
        .join("")
    );
    return JSON.parse(jsonPayload) as T;
  } catch {
    return null;
  }
}


export function extractUserFromAccessToken(token: string): Partial<User> | null {
  const claims = decodeJwt<Record<string, unknown>>(token);
  if (!claims) return null;
  return {
    email: (claims["email"] as string) || "",
    firstName: (claims["firstName"] as string) || "",
    lastName: (claims["lastName"] as string) || "",
    role: (claims["role"] as any) || undefined,
  } as Partial<User>;
}
