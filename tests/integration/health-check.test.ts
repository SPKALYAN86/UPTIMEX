import { describe, it, expect } from "vitest";
import { performHealthCheck } from "@/services/monitoring/engine";

describe("Health Check Engine Integration", () => {
  it("should successfully ping a valid website (https://example.com)", async () => {
    const result = await performHealthCheck({
      url: "https://example.com",
      httpMethod: "GET",
      timeoutMs: 10000,
    });

    expect(result.isSuccess).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.responseTimeMs).toBeGreaterThan(0);
    expect(result.errorType).toBeNull();
  });

  it("should block requests to loopback IP addresses via SSRF guard", async () => {
    const result = await performHealthCheck({
      url: "http://127.0.0.1:9090",
      httpMethod: "GET",
    });

    expect(result.isSuccess).toBe(false);
    expect(result.errorType).toBe("SSRF_BLOCKED");
    expect(result.errorMessage).toContain("private, loopback, or cloud metadata");
  });

  it("should enforce timeouts cleanly", async () => {
    // 1ms timeout is guaranteed to abort
    const result = await performHealthCheck({
      url: "https://example.com",
      httpMethod: "GET",
      timeoutMs: 1,
    });

    expect(result.isSuccess).toBe(false);
    expect(result.errorType).toBe("TIMEOUT");
  });
});
