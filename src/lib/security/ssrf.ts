import dns from "dns/promises";
import net from "net";

/**
 * Checks whether an IP address belongs to private, loopback, link-local, or cloud metadata ranges.
 */
export function isPrivateOrReservedIP(ip: string): boolean {
  // Normalize IPv6-mapped IPv4
  if (ip.startsWith("::ffff:")) {
    ip = ip.replace("::ffff:", "");
  }

  // Check IPv4
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    const [a, b, c, d] = parts;

    // 0.0.0.0/8 (Current network)
    if (a === 0) return true;

    // 10.0.0.0/8 (Private)
    if (a === 10) return true;

    // 127.0.0.0/8 (Loopback)
    if (a === 127) return true;

    // 169.254.0.0/16 (Link-local & AWS/GCP/Azure Cloud Metadata 169.254.169.254)
    if (a === 169 && b === 254) return true;

    // 172.16.0.0/12 (Private)
    if (a === 172 && b >= 16 && b <= 31) return true;

    // 192.168.0.0/16 (Private)
    if (a === 192 && b === 168) return true;

    // 100.64.0.0/10 (Carrier-grade NAT)
    if (a === 100 && b >= 64 && b <= 127) return true;

    // 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 (Documentation/TEST-NET)
    if (a === 192 && b === 0 && c === 2) return true;
    if (a === 198 && b === 51 && c === 100) return true;
    if (a === 203 && b === 0 && c === 113) return true;

    // 224.0.0.0/4 (Multicast)
    if (a >= 224 && a <= 239) return true;

    // 240.0.0.0/4 (Reserved)
    if (a >= 240) return true;

    // Broadcast
    if (a === 255 && b === 255 && c === 255 && d === 255) return true;

    return false;
  }

  // Check IPv6
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    // ::1 Loopback
    if (lower === "::1" || lower === "0000:0000:0000:0000:0000:0000:0000:0001") return true;
    // :: Unspecified
    if (lower === "::") return true;
    // Unique Local Addresses (fc00::/7)
    if (lower.startsWith("fc") || lower.startsWith("fd")) return true;
    // Link-local (fe80::/10)
    if (lower.startsWith("fe8") || lower.startsWith("fe9") || lower.startsWith("fea") || lower.startsWith("feb")) return true;

    return false;
  }

  // Unknown or invalid IP structure
  return true;
}

export interface UrlValidationResult {
  isValid: boolean;
  error?: string;
  resolvedIp?: string;
  url?: URL;
}

/**
 * Validates a target URL against SSRF attacks:
 * 1. Checks protocol (must be http: or https:).
 * 2. Checks host is not localhost, local, internal, etc.
 * 3. Resolves DNS records and verifies none of the IPs are private/reserved.
 */
export async function validateTargetUrl(rawUrl: string): Promise<UrlValidationResult> {
  try {
    if (!rawUrl || typeof rawUrl !== "string") {
      return { isValid: false, error: "URL is required" };
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return { isValid: false, error: "Invalid URL format" };
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { isValid: false, error: "Only HTTP and HTTPS protocols are permitted" };
    }

    const hostname = parsed.hostname.toLowerCase();

    // Check forbidden hostnames
    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal") ||
      hostname === "169.254.169.254" ||
      hostname === "metadata.google.internal"
    ) {
      return { isValid: false, error: "Requests to internal hostnames or metadata services are prohibited" };
    }

    // If hostname is directly an IP address
    if (net.isIP(hostname)) {
      if (isPrivateOrReservedIP(hostname)) {
        return { isValid: false, error: "Requests to private, loopback, or cloud metadata IP addresses are forbidden" };
      }
      return { isValid: true, resolvedIp: hostname, url: parsed };
    }

    // Resolve DNS (IPv4 and IPv6) to prevent DNS rebinding attacks
    try {
      const records = await dns.lookup(hostname, { all: true });
      if (!records || records.length === 0) {
        return { isValid: false, error: "Could not resolve domain name (DNS lookup failed)" };
      }

      for (const record of records) {
        if (isPrivateOrReservedIP(record.address)) {
          return {
            isValid: false,
            error: `Domain resolves to a prohibited internal IP address (${record.address})`,
          };
        }
      }

      return {
        isValid: true,
        resolvedIp: records[0].address,
        url: parsed,
      };
    } catch (dnsErr: any) {
      return {
        isValid: false,
        error: `DNS resolution error: ${dnsErr.message || "Domain does not exist"}`,
      };
    }
  } catch (err: any) {
    return { isValid: false, error: err.message || "Failed to validate URL" };
  }
}
