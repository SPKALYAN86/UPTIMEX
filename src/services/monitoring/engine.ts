import { validateTargetUrl } from "@/lib/security/ssrf";

export interface HealthCheckResult {
  isSuccess: boolean;
  statusCode: number | null;
  responseTimeMs: number;
  errorType: string | null;
  errorMessage: string | null;
  dnsTimeMs?: number;
  tcpTimeMs?: number;
  tlsTimeMs?: number;
  ipAddress?: string;
}

export interface PerformHealthCheckOptions {
  url: string;
  httpMethod?: string;
  timeoutMs?: number;
  expectedStatusCodes?: number[] | string;
  requestHeaders?: Record<string, string> | null;
  requestBody?: string | null;
  maxRedirects?: number;
  followRedirects?: boolean;
}

/**
 * Performs a secure, SSRF-guarded health check request to the target URL.
 */
export async function performHealthCheck(
  options: PerformHealthCheckOptions
): Promise<HealthCheckResult> {
  const {
    url,
    httpMethod = "GET",
    timeoutMs = 10000,
    expectedStatusCodes = [200, 201, 204, 301, 302],
    requestHeaders,
    requestBody,
  } = options;

  // 1. SSRF and DNS check
  const validation = await validateTargetUrl(url);
  if (!validation.isValid) {
    return {
      isSuccess: false,
      statusCode: null,
      responseTimeMs: 0,
      errorType: "SSRF_BLOCKED",
      errorMessage: validation.error || "Request blocked by SSRF protection policy",
      ipAddress: validation.resolvedIp,
    };
  }

  const startTime = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers: Record<string, string> = {
      "User-Agent": "UptimeX-Monitor/1.0 (+https://uptimex.dev)",
      Accept: "*/*",
      ...(requestHeaders || {}),
    };

    const fetchOptions: RequestInit = {
      method: httpMethod,
      headers,
      signal: controller.signal,
      redirect: options.followRedirects === false ? "manual" : "follow",
    };

    if (requestBody && !["GET", "HEAD"].includes(httpMethod.toUpperCase())) {
      fetchOptions.body = requestBody;
    }

    const response = await fetch(url, fetchOptions);
    const duration = Math.round(performance.now() - startTime);
    clearTimeout(timeoutId);

    const rawCodes = expectedStatusCodes || [200, 201, 204, 301, 302];
    const parsedCodes: number[] = Array.isArray(rawCodes)
      ? rawCodes.map(Number)
      : typeof rawCodes === "string"
      ? (rawCodes as string).split(",").map((s) => Number(s.trim()))
      : [200, 201, 204, 301, 302];

    const isSuccess = parsedCodes.includes(response.status);
    let errorMessage: string | null = null;
    let errorType: string | null = null;

    if (!isSuccess) {
      errorType = `HTTP_${response.status}`;
      errorMessage = `Server returned HTTP status ${response.status} (${response.statusText || "Unexpected Status"})`;
    }

    return {
      isSuccess,
      statusCode: response.status,
      responseTimeMs: duration,
      errorType,
      errorMessage,
      ipAddress: validation.resolvedIp,
    };
  } catch (error: any) {
    clearTimeout(timeoutId);
    const duration = Math.round(performance.now() - startTime);

    if (error.name === "AbortError") {
      return {
        isSuccess: false,
        statusCode: null,
        responseTimeMs: duration,
        errorType: "TIMEOUT",
        errorMessage: `Request timed out after ${timeoutMs}ms`,
        ipAddress: validation.resolvedIp,
      };
    }

    const errorMsg = error.message || "Connection failed";
    let errorType = "NETWORK_ERROR";

    if (error.code === "ECONNREFUSED") errorType = "ECONNREFUSED";
    else if (error.code === "ENOTFOUND") errorType = "ENOTFOUND";
    else if (error.code === "ETIMEDOUT") errorType = "ETIMEDOUT";
    else if (error.code === "ECONNRESET") errorType = "ECONNRESET";
    else if (errorMsg.includes("certificate") || errorMsg.includes("SSL") || errorMsg.includes("TLS")) {
      errorType = "SSL_ERROR";
    }

    return {
      isSuccess: false,
      statusCode: null,
      responseTimeMs: duration,
      errorType,
      errorMessage: errorMsg,
      ipAddress: validation.resolvedIp,
    };
  }
}
