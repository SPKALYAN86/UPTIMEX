import { describe, it, expect } from "vitest";
import { getErrorExplanation, generateErrorSignature } from "@/lib/ai/intelligence";

describe("UptimeX Intelligence & Deterministic Diagnostics", () => {
  it("should generate consistent error signature hashes", () => {
    const sig1 = generateErrorSignature(502, "HTTP_502", "Bad Gateway");
    const sig2 = generateErrorSignature(502, "HTTP_502", "Bad Gateway");
    const sig3 = generateErrorSignature(500, "HTTP_500", "Internal Server Error");

    expect(sig1).toBe(sig2);
    expect(sig1).not.toBe(sig3);
  });

  it("should provide deterministic explanations for HTTP 502 without external API", async () => {
    const explanation = await getErrorExplanation({
      statusCode: 502,
      errorType: "HTTP_502",
      errorMessage: "Server returned HTTP status 502 (Bad Gateway)",
    });

    expect(explanation.technicalError).toContain("502");
    expect(explanation.humanExplanation).toContain("reverse proxy");
    expect(explanation.possibleCauses.length).toBeGreaterThan(0);
    expect(explanation.troubleshootingSteps.length).toBeGreaterThan(0);
    expect(explanation.severityAssessment).toBe("HIGH");
  });

  it("should provide deterministic explanations for Connection Refused", async () => {
    const explanation = await getErrorExplanation({
      statusCode: null,
      errorType: "ECONNREFUSED",
      errorMessage: "connect ECONNREFUSED 127.0.0.1:80",
    });

    expect(explanation.technicalError).toContain("ECONNREFUSED");
    expect(explanation.humanExplanation).toContain("refused");
    expect(explanation.severityAssessment).toBe("CRITICAL");
  });

  it("should provide deterministic explanations for SSL certificate issues", async () => {
    const explanation = await getErrorExplanation({
      statusCode: null,
      errorType: "CERT_HAS_EXPIRED",
      errorMessage: "certificate has expired",
    });

    expect(explanation.technicalError).toContain("SSL");
    expect(explanation.severityAssessment).toBe("CRITICAL");
  });
});
