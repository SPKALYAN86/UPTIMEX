import { describe, it, expect } from "vitest";
import { formatDowntimeAlert, formatRecoveryAlert, formatSslWarningAlert } from "@/lib/telegram/bot";

describe("Telegram Alert Message Formatting", () => {
  it("should correctly format downtime alert with HTML tags and escaping", () => {
    const text = formatDowntimeAlert({
      websiteName: "Payment Gateway <Prod>",
      url: "https://pay.example.com",
      statusCode: 503,
      errorReason: "Service Unavailable",
      responseTimeMs: 250,
      detectedAt: new Date("2026-01-01T12:00:00Z"),
      incidentId: "inc-123",
    });

    expect(text).toContain("UPTIMEX ALERT: WEBSITE DOWN");
    expect(text).toContain("&lt;Prod&gt;"); // Escaped HTML
    expect(text).toContain("HTTP 503");
    expect(text).toContain("https://pay.example.com");
  });

  it("should correctly format recovery alert with calculated duration", () => {
    const text = formatRecoveryAlert({
      websiteName: "Auth Server",
      url: "https://auth.example.com",
      durationSeconds: 420, // 7 minutes
      recoveredAt: new Date("2026-01-01T12:07:00Z"),
      responseTimeMs: 85,
    });

    expect(text).toContain("UPTIMEX RECOVERY: WEBSITE ONLINE");
    expect(text).toContain("7 minutes");
    expect(text).toContain("85 ms");
  });

  it("should format SSL expiration warning alert", () => {
    const text = formatSslWarningAlert({
      websiteName: "Customer Portal",
      url: "https://portal.example.com",
      daysRemaining: 7,
      validTo: new Date("2026-01-08T00:00:00Z"),
      issuer: "Let's Encrypt",
    });

    expect(text).toContain("UPTIMEX SSL EXPIRATION WARNING");
    expect(text).toContain("7 days");
    expect(text).toContain("Let's Encrypt");
  });
});
