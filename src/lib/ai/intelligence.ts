import crypto from "crypto";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { prisma } from "../db/prisma";

export interface AIExplanationResult {
  technicalError: string;
  humanExplanation: string;
  possibleCauses: string[];
  troubleshootingSteps: string[];
  severityAssessment: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  incidentSummary: string;
  isFallback: boolean;
}

/**
 * Deterministic fallback explanations for common web errors
 * Ensures UptimeX functions 100% reliably even when AI API is unavailable.
 */
function getDeterministicFallback(
  statusCode: number | null | undefined,
  errorType: string | null | undefined,
  errorMessage: string | null | undefined
): AIExplanationResult {
  const code = statusCode || 0;
  const msg = errorMessage || errorType || "Unknown connection failure";

  if (code === 502) {
    return {
      technicalError: `HTTP 502 Bad Gateway (${msg})`,
      humanExplanation:
        "The server acting as a gateway or reverse proxy (e.g., NGINX, Cloudflare) received an invalid response from your upstream application server.",
      possibleCauses: [
        "Your backend Node.js, Python, or Go application crashed or stopped running.",
        "Upstream service connection timed out or is listening on the wrong port/socket.",
        "High server memory/CPU usage caused the application process to terminate (OOM killed).",
        "A recent deployment introduced fatal startup syntax or runtime configuration errors.",
      ],
      troubleshootingSteps: [
        "Check your backend application logs (e.g., pm2 logs, docker logs, or journalctl -u service).",
        "Verify your upstream process is active: run 'systemctl status' or 'ps aux'.",
        "Inspect reverse proxy configuration (e.g., proxy_pass directive in /etc/nginx/sites-available).",
        "Check system resource metrics for CPU or memory spikes right before the incident.",
      ],
      severityAssessment: "HIGH",
      incidentSummary: "Upstream application server failed to respond to the reverse proxy.",
      isFallback: true,
    };
  }

  if (code === 504 || errorType === "TIMEOUT") {
    return {
      technicalError: `HTTP 504 Gateway Timeout / Client Timeout (${msg})`,
      humanExplanation:
        "The web server did not receive a timely response from an upstream server or database required to complete the request within the configured timeout threshold.",
      possibleCauses: [
        "Database deadlock, unindexed heavy query, or connection pool exhaustion.",
        "An external 3rd-party API dependency hung or took too long to respond.",
        "Application thread blocking or synchronous CPU-intensive operations.",
        "Network congestion or packet loss between reverse proxy and origin server.",
      ],
      troubleshootingSteps: [
        "Inspect database slow query logs and active connection counts.",
        "Check external API dependencies and implement circuit breakers or timeouts.",
        "Review server load averages and network throughput.",
        "Consider increasing the gateway proxy_read_timeout if operations are legitimately long, or offload heavy tasks to background queues.",
      ],
      severityAssessment: "HIGH",
      incidentSummary: "Server timed out waiting for upstream dependency or internal computation.",
      isFallback: true,
    };
  }

  if (code === 500) {
    return {
      technicalError: `HTTP 500 Internal Server Error (${msg})`,
      humanExplanation:
        "The server encountered an unexpected condition that prevented it from fulfilling the request. This typically indicates an unhandled exception or code failure.",
      possibleCauses: [
        "Unhandled exception or runtime crash in application code.",
        "Missing environment variables or secret misconfigurations.",
        "Database connection error or schema migration mismatch.",
        "File permission errors or missing required files/assets.",
      ],
      troubleshootingSteps: [
        "Review application error logs and stack traces around the timestamp of failure.",
        "Verify environment variables and secrets are correctly populated.",
        "Test database connectivity from the application environment.",
        "Ensure recent git commits or deployments did not introduce regressions.",
      ],
      severityAssessment: "CRITICAL",
      incidentSummary: "Internal application crash or unhandled runtime exception.",
      isFallback: true,
    };
  }

  if (code === 503) {
    return {
      technicalError: `HTTP 503 Service Unavailable (${msg})`,
      humanExplanation:
        "The server is currently unable to handle the incoming request, usually due to being temporarily overloaded or undergoing maintenance.",
      possibleCauses: [
        "Server traffic spike exceeding capacity or rate limits.",
        "Scheduled maintenance mode enabled on the web application.",
        "Web server running out of available worker threads or memory.",
        "Cloud platform or container orchestrator restarting containers.",
      ],
      troubleshootingSteps: [
        "Check whether maintenance mode flag or header was accidentally left enabled.",
        "Review current concurrent connections and auto-scaling group metrics.",
        "Inspect container health checks and restart policies.",
        "Implement rate limiting or add CDN edge caching to mitigate sudden spikes.",
      ],
      severityAssessment: "HIGH",
      incidentSummary: "Service is overloaded, undergoing maintenance, or restarting.",
      isFallback: true,
    };
  }

  if (errorType === "CERT_HAS_EXPIRED" || errorType === "SSL_ERROR") {
    return {
      technicalError: `SSL/TLS Certificate Error (${msg})`,
      humanExplanation:
        "The HTTPS SSL/TLS certificate for this domain has expired, is self-signed, or has a domain name mismatch, causing browsers and clients to abort the connection.",
      possibleCauses: [
        "Let's Encrypt or Certbot automated renewal failed or certbot cron job did not run.",
        "Domain DNS records changed and no longer point to the host that renews the certificate.",
        "Port 80 HTTP challenge was blocked by firewall or CDN.",
        "Certificate chain is incomplete (missing intermediate CA bundle).",
      ],
      troubleshootingSteps: [
        "Run 'certbot renew --dry-run' on your server to diagnose renewal issues.",
        "Check that port 80 is open to allow ACME HTTP-01 challenge completion.",
        "Verify domain DNS A/AAAA records point to the correct server IP.",
        "Inspect full certificate chain with 'openssl s_client -connect domain:443'.",
      ],
      severityAssessment: "CRITICAL",
      incidentSummary: "SSL/TLS certificate invalidity prevents secure HTTPS communication.",
      isFallback: true,
    };
  }

  if (errorType === "ECONNREFUSED") {
    return {
      technicalError: `Connection Refused (ECONNREFUSED) (${msg})`,
      humanExplanation:
        "The target machine actively refused the connection attempt. No service is currently listening on the requested port, or a firewall is rejecting packets.",
      possibleCauses: [
        "The web server process (e.g. NGINX, Apache, Node) is completely stopped.",
        "The server is bound to localhost (127.0.0.1) instead of public interface (0.0.0.0).",
        "Host or cloud firewall (AWS Security Group, UFW, iptables) is blocking the target port.",
        "Port configuration mismatch between DNS/port routing and web server.",
      ],
      troubleshootingSteps: [
        "Check if web server is running: 'sudo netstat -tulpn' or 'ss -tulpn'.",
        "Ensure your server listens on '0.0.0.0' or '::', not just '127.0.0.1'.",
        "Verify cloud firewall security groups allow inbound traffic on port 80/443.",
        "Confirm host firewall rules: 'sudo ufw status'.",
      ],
      severityAssessment: "CRITICAL",
      incidentSummary: "Connection actively rejected. Target web server service is not listening.",
      isFallback: true,
    };
  }

  if (errorType === "ENOTFOUND") {
    return {
      technicalError: `DNS Lookup Failure (ENOTFOUND) (${msg})`,
      humanExplanation:
        "The DNS server could not resolve the requested hostname to an IP address. The domain name may be unregistered, expired, or nameservers are failing.",
      possibleCauses: [
        "Domain registration expired or is locked in registrar grace period.",
        "Nameserver delegation error or recent DNS record deletion.",
        "Typo in domain name configuration within monitoring settings.",
        "Authoritative nameservers are down or experiencing DDoS.",
      ],
      troubleshootingSteps: [
        "Verify domain registration status via WHOIS lookup.",
        "Query DNS records directly: 'dig A yourdomain.com +trace'.",
        "Check nameserver delegation with 'dig NS yourdomain.com'.",
        "Confirm domain URL spelling in UptimeX website settings.",
      ],
      severityAssessment: "CRITICAL",
      incidentSummary: "Domain name failed to resolve via public DNS nameservers.",
      isFallback: true,
    };
  }

  return {
    technicalError: `Network / HTTP Failure: ${code ? `HTTP ${code}` : ""} ${msg}`,
    humanExplanation:
      "The monitored target failed health checks due to network instability, server rejection, or an unexpected HTTP response.",
    possibleCauses: [
      "Intermittent network routing or packet loss.",
      "Target host rate limiting or WAF blocking monitoring probes.",
      "Unexpected HTTP response code that does not match expected criteria.",
    ],
    troubleshootingSteps: [
      "Review target server access logs around the timestamp.",
      "Verify whether any Web Application Firewall (WAF) or bot protection is active.",
      "Check UptimeX website configuration to ensure expected status codes are accurate.",
    ],
    severityAssessment: "MEDIUM",
    incidentSummary: "Target failed health check criteria.",
    isFallback: true,
  };
}

/**
 * Sanitizes input text before sending to AI to protect sensitive headers, cookies, credentials.
 */
function sanitizeErrorInput(text: string): string {
  if (!text) return "";
  return text
    .replace(/(bearer\s+)[a-zA-Z0-9_\-\.]+/gi, "$1[REDACTED]")
    .replace(/(password|secret|token|api_key|apikey)=([^\s&]+)/gi, "$1=[REDACTED]")
    .replace(/(cookie:\s*)[^\r\n]+/gi, "$1[REDACTED]")
    .replace(/(authorization:\s*)[^\r\n]+/gi, "$1[REDACTED]")
    .slice(0, 1000);
}

/**
 * Computes an error signature for caching
 */
export function generateErrorSignature(
  statusCode: number | null | undefined,
  errorType: string | null | undefined,
  sanitizedMessage: string
): string {
  const raw = `${statusCode || 0}:${errorType || "NONE"}:${sanitizedMessage.slice(0, 100)}`;
  return crypto.createHash("sha256").update(raw).digest("hex");
}

/**
 * Generates an intelligent explanation for an incident or error.
 * Checks cache first -> Calls Gemini if configured -> Fallbacks deterministically.
 */
export async function getErrorExplanation(params: {
  incidentId?: string;
  websiteId?: string;
  statusCode?: number | null;
  errorType?: string | null;
  errorMessage?: string | null;
  websiteUrl?: string;
}): Promise<AIExplanationResult> {
  const sanitizedMsg = sanitizeErrorInput(params.errorMessage || "");
  const signature = generateErrorSignature(params.statusCode, params.errorType, sanitizedMsg);

  // 1. Check database cache
  try {
    const cached = await prisma.aIExplanation.findFirst({
      where: {
        errorSignature: signature,
        cachedUntil: { gt: new Date() },
      },
    });

    if (cached) {
      let causes = cached.possibleCauses as any;
      if (typeof causes === "string") {
        try { causes = JSON.parse(causes); } catch { causes = [causes]; }
      }
      let steps = cached.troubleshootingSteps as any;
      if (typeof steps === "string") {
        try { steps = JSON.parse(steps); } catch { steps = [steps]; }
      }
      return {
        technicalError: cached.technicalError,
        humanExplanation: cached.humanExplanation,
        possibleCauses: Array.isArray(causes) ? causes : [],
        troubleshootingSteps: Array.isArray(steps) ? steps : [],
        severityAssessment: cached.severityAssessment as any,
        incidentSummary: cached.incidentSummary,
        isFallback: false,
      };
    }
  } catch {
    // Database read failure or offline; continue to logic
  }

  // 2. Deterministic baseline
  const fallback = getDeterministicFallback(params.statusCode, params.errorType, sanitizedMsg);

  // 3. If Gemini API key is available, enhance with AI
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return fallback;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `You are the error-note helper for UptimeX, a small uptime monitor. Write like an experienced SRE explaining a failure to a teammate: plain, direct, calm, and practical. Avoid hype and filler.
Look at this failed check and explain what probably happened:

Target URL: ${params.websiteUrl || "Unknown"}
HTTP Status Code: ${params.statusCode || "None"}
Error Type: ${params.errorType || "None"}
Error Message: ${sanitizedMsg}

Respond ONLY in valid JSON matching this schema:
{
  "technicalError": "Brief technical summary",
  "humanExplanation": "Short plain-English explanation of what happened",
  "possibleCauses": ["cause 1", "cause 2", "cause 3", "cause 4"],
  "troubleshootingSteps": ["step 1", "step 2", "step 3", "step 4"],
  "severityAssessment": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
  "incidentSummary": "One-sentence summary"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(text);

    const explanationResult: AIExplanationResult = {
      technicalError: parsed.technicalError || fallback.technicalError,
      humanExplanation: parsed.humanExplanation || fallback.humanExplanation,
      possibleCauses: Array.isArray(parsed.possibleCauses) ? parsed.possibleCauses : fallback.possibleCauses,
      troubleshootingSteps: Array.isArray(parsed.troubleshootingSteps) ? parsed.troubleshootingSteps : fallback.troubleshootingSteps,
      severityAssessment: ["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(parsed.severityAssessment)
        ? parsed.severityAssessment
        : fallback.severityAssessment,
      incidentSummary: parsed.incidentSummary || fallback.incidentSummary,
      isFallback: false,
    };

    // Cache the result in the database for 7 days
    try {
      const cacheExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await prisma.aIExplanation.upsert({
        where: { errorSignature: signature },
        update: {
          incidentId: params.incidentId,
          websiteId: params.websiteId,
          technicalError: explanationResult.technicalError,
          humanExplanation: explanationResult.humanExplanation,
          possibleCauses: JSON.stringify(explanationResult.possibleCauses),
          troubleshootingSteps: JSON.stringify(explanationResult.troubleshootingSteps),
          severityAssessment: explanationResult.severityAssessment,
          incidentSummary: explanationResult.incidentSummary,
          cachedUntil: cacheExpires,
        },
        create: {
          errorSignature: signature,
          incidentId: params.incidentId,
          websiteId: params.websiteId,
          technicalError: explanationResult.technicalError,
          humanExplanation: explanationResult.humanExplanation,
          possibleCauses: JSON.stringify(explanationResult.possibleCauses),
          troubleshootingSteps: JSON.stringify(explanationResult.troubleshootingSteps),
          severityAssessment: explanationResult.severityAssessment,
          incidentSummary: explanationResult.incidentSummary,
          cachedUntil: cacheExpires,
        },
      });
    } catch {
      // Ignore cache write failure
    }

    return explanationResult;
  } catch (err) {
    console.warn("AI generation failed, using deterministic fallback:", err);
    return fallback;
  }
}
