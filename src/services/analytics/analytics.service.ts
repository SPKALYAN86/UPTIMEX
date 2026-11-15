import { prisma } from "@/lib/db/prisma";

export interface LatencyPercentiles {
  avg: number;
  min: number;
  max: number;
  p50: number;
  p95: number;
  p99: number;
}

export interface HealthScoreBreakdown {
  totalScore: number;
  uptimeScore: number; // Max 40
  latencyScore: number; // Max 30
  failureScore: number; // Max 15
  incidentScore: number; // Max 15
  rating: "EXCELLENT" | "GOOD" | "FAIR" | "POOR";
  formulaExplanation: string;
}

export interface AnalyticsSummary {
  uptimePercentage: number;
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  latency: LatencyPercentiles;
  healthScore: HealthScoreBreakdown;
  timeSeries: Array<{
    timestamp: string;
    responseTimeMs: number;
    isSuccess: boolean;
    statusCode: number | null;
  }>;
}

export class AnalyticsService {
  /**
   * Computes exact percentiles from an array of numbers.
   */
  static calculatePercentiles(values: number[]): LatencyPercentiles {
    if (values.length === 0) {
      return { avg: 0, min: 0, max: 0, p50: 0, p95: 0, p99: 0 };
    }

    const sorted = [...values].sort((a, b) => a - b);
    const sum = sorted.reduce((acc, v) => acc + v, 0);
    const avg = Math.round(sum / sorted.length);
    const min = sorted[0];
    const max = sorted[sorted.length - 1];

    const getPercentile = (p: number) => {
      const idx = Math.min(
        sorted.length - 1,
        Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)
      );
      return sorted[idx];
    };

    return {
      avg,
      min,
      max,
      p50: getPercentile(50),
      p95: getPercentile(95),
      p99: getPercentile(99),
    };
  }

  /**
   * Deterministic Health Score (0-100)
   * Formula:
   * 1. Uptime Score (40 pts): Uptime% * 0.4
   * 2. Latency Score (30 pts):
   *    - Avg Latency < 200ms -> 30 pts
   *    - 200ms-800ms -> linearly scaled between 30 and 15 pts
   *    - 800ms-2500ms -> linearly scaled between 15 and 0 pts
   *    - > 2500ms -> 0 pts
   * 3. Failure Frequency Score (15 pts): (1 - (failed / total)) * 15
   * 4. Incident Score (15 pts): Max(0, 15 - (incidentCount * 5))
   */
  static calculateHealthScore(params: {
    uptimePercentage: number;
    avgLatencyMs: number;
    failedChecks: number;
    totalChecks: number;
    incidentCount: number;
  }): HealthScoreBreakdown {
    const { uptimePercentage, avgLatencyMs, failedChecks, totalChecks, incidentCount } = params;

    // 1. Uptime Component (40 pts)
    const uptimeScore = Math.max(0, Math.min(40, (uptimePercentage / 100) * 40));

    // 2. Latency Component (30 pts)
    let latencyScore = 30;
    if (avgLatencyMs > 2500) {
      latencyScore = 0;
    } else if (avgLatencyMs > 800) {
      latencyScore = Math.max(0, 15 - ((avgLatencyMs - 800) / 1700) * 15);
    } else if (avgLatencyMs > 200) {
      latencyScore = 15 + (1 - (avgLatencyMs - 200) / 600) * 15;
    }

    // 3. Failure Frequency Component (15 pts)
    const failRate = totalChecks > 0 ? failedChecks / totalChecks : 0;
    const failureScore = Math.max(0, (1 - failRate) * 15);

    // 4. Incident Component (15 pts)
    const incidentScore = Math.max(0, 15 - incidentCount * 5);

    const totalScore = Math.round((uptimeScore + latencyScore + failureScore + incidentScore) * 10) / 10;

    let rating: "EXCELLENT" | "GOOD" | "FAIR" | "POOR" = "POOR";
    if (totalScore >= 90) rating = "EXCELLENT";
    else if (totalScore >= 75) rating = "GOOD";
    else if (totalScore >= 50) rating = "FAIR";

    const formulaExplanation =
      "Health Score (0-100) = Uptime Score (40%) + Latency Performance (30%) + Reliability Rate (15%) + Incident Stability (15%).";

    return {
      totalScore,
      uptimeScore: Math.round(uptimeScore * 10) / 10,
      latencyScore: Math.round(latencyScore * 10) / 10,
      failureScore: Math.round(failureScore * 10) / 10,
      incidentScore: Math.round(incidentScore * 10) / 10,
      rating,
      formulaExplanation,
    };
  }

  /**
   * Generates comprehensive analytics for a website over a specific time range.
   */
  static async getWebsiteAnalytics(
    websiteId: string,
    period: "24h" | "7d" | "30d" | "custom" = "24h",
    customStart?: Date,
    customEnd?: Date
  ): Promise<AnalyticsSummary> {
    let startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const endDate = customEnd || new Date();

    if (period === "7d") {
      startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === "30d") {
      startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    } else if (period === "custom" && customStart) {
      startDate = customStart;
    }

    // Fetch checks within timeframe (limited to most recent 2000 points to keep charts smooth)
    const checks = await prisma.healthCheck.findMany({
      where: {
        websiteId,
        checkedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { checkedAt: "asc" },
      take: 2000,
    });

    const totalChecks = checks.length;
    const successfulChecks = checks.filter((c) => c.isSuccess).length;
    const failedChecks = totalChecks - successfulChecks;
    const uptimePercentage = totalChecks > 0 ? (successfulChecks / totalChecks) * 100 : 100;

    const latencies = checks.map((c) => c.responseTimeMs);
    const latency = this.calculatePercentiles(latencies);

    // Fetch incident count in timeframe
    const incidentCount = await prisma.incident.count({
      where: {
        websiteId,
        startedAt: { gte: startDate, lte: endDate },
      },
    });

    const healthScore = this.calculateHealthScore({
      uptimePercentage,
      avgLatencyMs: latency.avg,
      failedChecks,
      totalChecks,
      incidentCount,
    });

    const timeSeries = checks.map((c) => ({
      timestamp: c.checkedAt.toISOString(),
      responseTimeMs: c.responseTimeMs,
      isSuccess: c.isSuccess,
      statusCode: c.statusCode,
    }));

    return {
      uptimePercentage: Math.round(uptimePercentage * 100) / 100,
      totalChecks,
      successfulChecks,
      failedChecks,
      latency,
      healthScore,
      timeSeries,
    };
  }
}
