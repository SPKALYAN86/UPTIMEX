import { describe, it, expect } from "vitest";
import { encryptText, decryptText } from "@/lib/security/crypto";

describe("Cryptographic Security (AES-256-GCM)", () => {
  it("should encrypt and decrypt strings cleanly", () => {
    const rawToken = "123456789:ABCdefGHIjklMNOpqrsTUVwxyz_TelegramBotSecret";
    const encrypted = encryptText(rawToken);

    expect(encrypted).not.toBe(rawToken);
    expect(encrypted.split(":")).toHaveLength(3); // iv:authTag:cipher

    const decrypted = decryptText(encrypted);
    expect(decrypted).toBe(rawToken);
  });

  it("should return empty string on invalid cipher text", () => {
    expect(decryptText("corrupted:cipher:payload")).toBe("");
    expect(decryptText("")).toBe("");
  });
});
