import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword, signToken, verifyToken } from "@/lib/auth/jwt";

describe("Authentication & Session Cryptography", () => {
  it("should securely hash and verify passwords using bcrypt", async () => {
    const raw = "SuperSecretPassword123!";
    const hash = await hashPassword(raw);

    expect(hash).not.toBe(raw);
    expect(hash.startsWith("$2a$") || hash.startsWith("$2b$")).toBe(true);

    const valid = await verifyPassword(raw, hash);
    expect(valid).toBe(true);

    const invalid = await verifyPassword("WrongPassword", hash);
    expect(invalid).toBe(false);
  });

  it("should sign and verify JWT tokens", async () => {
    const payload = {
      userId: "user-uuid-1234",
      email: "engineer@uptimex.dev",
      role: "ADMIN",
    };

    const token = await signToken(payload, "1h");
    expect(typeof token).toBe("string");
    expect(token.split(".")).toHaveLength(3);

    const verified = await verifyToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe(payload.userId);
    expect(verified?.email).toBe(payload.email);
    expect(verified?.role).toBe(payload.role);
  });

  it("should reject tampered tokens", async () => {
    const token = await signToken({ userId: "1", email: "a@b.com", role: "USER" });
    const tampered = token.slice(0, -5) + "abcde";

    const verified = await verifyToken(tampered);
    expect(verified).toBeNull();
  });
});
