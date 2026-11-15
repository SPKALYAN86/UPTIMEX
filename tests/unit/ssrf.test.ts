import { describe, it, expect } from "vitest";
import { isPrivateOrReservedIP, validateTargetUrl } from "@/lib/security/ssrf";

describe("Anti-SSRF & DNS Guard", () => {
  describe("isPrivateOrReservedIP", () => {
    it("should flag loopback addresses (127.0.0.1, 127.0.0.2)", () => {
      expect(isPrivateOrReservedIP("127.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIP("127.0.1.1")).toBe(true);
    });

    it("should flag cloud metadata IP (169.254.169.254)", () => {
      expect(isPrivateOrReservedIP("169.254.169.254")).toBe(true);
    });

    it("should flag private RFC 1918 subnets (10.x, 172.16-31.x, 192.168.x)", () => {
      expect(isPrivateOrReservedIP("10.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIP("172.16.0.5")).toBe(true);
      expect(isPrivateOrReservedIP("172.31.255.255")).toBe(true);
      expect(isPrivateOrReservedIP("192.168.1.1")).toBe(true);
    });

    it("should flag IPv6 loopback and link-local", () => {
      expect(isPrivateOrReservedIP("::1")).toBe(true);
      expect(isPrivateOrReservedIP("fe80::1")).toBe(true);
    });

    it("should allow valid public IP addresses", () => {
      expect(isPrivateOrReservedIP("8.8.8.8")).toBe(false);
      expect(isPrivateOrReservedIP("1.1.1.1")).toBe(false);
      expect(isPrivateOrReservedIP("93.184.216.34")).toBe(false);
    });
  });

  describe("validateTargetUrl", () => {
    it("should reject non-http/https protocols", async () => {
      const res = await validateTargetUrl("ftp://files.example.com");
      expect(res.isValid).toBe(false);
      expect(res.error).toContain("Only HTTP and HTTPS");
    });

    it("should reject internal hostname strings", async () => {
      const res = await validateTargetUrl("http://localhost:8080");
      expect(res.isValid).toBe(false);
    });

    it("should reject direct private IP in URL", async () => {
      const res = await validateTargetUrl("http://192.168.1.50/metrics");
      expect(res.isValid).toBe(false);
    });

    it("should reject cloud metadata URLs", async () => {
      const res = await validateTargetUrl("http://169.254.169.254/latest/meta-data/");
      expect(res.isValid).toBe(false);
    });

    it("should accept valid public URLs", async () => {
      const res = await validateTargetUrl("https://example.com");
      expect(res.isValid).toBe(true);
      expect(res.url?.hostname).toBe("example.com");
    });
  });
});
