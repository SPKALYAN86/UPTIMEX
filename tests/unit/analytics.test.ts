import { describe, it, expect } from "vitest";
import { AnalyticsService } from "@/services/analytics/analytics.service";

describe("Analytics Engine & Health Score", () => {
  describe("calculatePercentiles", () => {
    it("should return zeros for empty dataset", () => {
      const res = AnalyticsService.calculatePercentiles([]);
      expect(res).toEqual({ avg: 0, min: 0, max: 0, p50: 0, p95: 0, p99: 0 });
    });

    it("should accurately compute P50, P95, P99, min, max, avg", () => {
      // 100 values from 1 to 100
      const values = Array.from({ length: 100 }, (_, i) => i + 1);
      const res = AnalyticsService.calculatePercentiles(values);

      expect(res.min).toBe(1);
      expect(res.max).toBe(100);
      expect(res.avg).toBe(51); // (100*101)/(2*100) = 50.5 -> 51
      expect(res.p50).toBe(50);
      expect(res.p95).toBe(95);
      expect(res.p99).toBe(99);
    });
  });

  describe("calculateHealthScore", () => {
    it("should return near 100 score for pristine service", () => {
      const score = AnalyticsService.calculateHealthScore({
        uptimePercentage: 100,
        avgLatencyMs: 150,
        failedChecks: 0,
        totalChecks: 500,
        incidentCount: 0,
      });

      expect(score.totalScore).toBe(100);
      expect(score.rating).toBe("EXCELLENT");
      expect(score.uptimeScore).toBe(40);
      expect(score.latencyScore).toBe(30);
      expect(score.failureScore).toBe(15);
      expect(score.incidentScore).toBe(15);
    });

    it("should degrade score when latency is high and incidents occurred", () => {
      const score = AnalyticsService.calculateHealthScore({
        uptimePercentage: 92.5,
        avgLatencyMs: 950,
        failedChecks: 15,
        totalChecks: 200,
        incidentCount: 2,
      });

      expect(score.totalScore).toBeLessThan(85);
      expect(score.totalScore).toBeGreaterThan(40);
      expect(score.formulaExplanation).toBeDefined();
    });

    it("should drop score below 50 for degraded / failing site", () => {
      const score = AnalyticsService.calculateHealthScore({
        uptimePercentage: 70,
        avgLatencyMs: 2800,
        failedChecks: 60,
        totalChecks: 200,
        incidentCount: 4,
      });

      expect(score.rating).toBe("POOR");
      expect(score.totalScore).toBeLessThan(50);
      expect(score.latencyScore).toBe(0); // Above 2500ms gets 0 pts
    });
  });
});
