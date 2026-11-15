import { decryptText } from "../security/crypto";
import { prisma } from "../db/prisma";

export interface SendTelegramMessageOptions {
  token?: string;
  chatId: string;
  text: string;
  parseMode?: "HTML" | "Markdown" | "MarkdownV2";
  disableNotification?: boolean;
}

export class TelegramBotClient {
  private token: string;
  private baseUrl: string;

  constructor(token: string) {
    this.token = token;
    this.baseUrl = `https://api.telegram.org/bot${token}`;
  }

  async getMe() {
    const res = await fetch(`${this.baseUrl}/getMe`);
    return res.json();
  }

  async sendMessage(options: {
    chatId: string;
    text: string;
    parseMode?: string;
    disableNotification?: boolean;
  }) {
    const res = await fetch(`${this.baseUrl}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: options.chatId,
        text: options.text,
        parse_mode: options.parseMode || "HTML",
        disable_web_page_preview: true,
        disable_notification: options.disableNotification || false,
      }),
    });

    const data = await res.json();
    if (!data.ok) {
      throw new Error(`Telegram API Error: ${data.description || "Unknown error"}`);
    }
    return data;
  }

  async setWebhook(url: string) {
    const res = await fetch(`${this.baseUrl}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    return res.json();
  }

  async deleteWebhook() {
    const res = await fetch(`${this.baseUrl}/deleteWebhook`, {
      method: "POST",
    });
    return res.json();
  }

  async getUpdates(offset?: number) {
    const url = offset ? `${this.baseUrl}/getUpdates?offset=${offset}` : `${this.baseUrl}/getUpdates`;
    const res = await fetch(url);
    return res.json();
  }
}

/**
 * Retrieves the decrypted TelegramBotClient for a user.
 */
export async function getTelegramClientForUser(userId: string): Promise<{
  client: TelegramBotClient | null;
  chatId: string | null;
}> {
  const integration = await prisma.telegramIntegration.findUnique({
    where: { userId },
  });

  if (!integration || !integration.isConnected || !integration.chatId) {
    return { client: null, chatId: null };
  }

  const rawToken = integration.botTokenEncrypted
    ? decryptText(integration.botTokenEncrypted)
    : process.env.TELEGRAM_BOT_TOKEN;

  if (!rawToken) {
    return { client: null, chatId: null };
  }

  return {
    client: new TelegramBotClient(rawToken),
    chatId: integration.chatId,
  };
}

/**
 * Format downtime alert message
 */
export function formatDowntimeAlert(params: {
  websiteName: string;
  url: string;
  statusCode?: number | null;
  errorReason: string;
  responseTimeMs?: number;
  detectedAt: Date;
  incidentId: string;
}): string {
  const formattedTime = params.detectedAt.toUTCString();
  const statusStr = params.statusCode ? `HTTP ${params.statusCode}` : "Unreachable / Timeout";

  return `🚨 <b>UPTIMEX ALERT: WEBSITE DOWN</b>

<b>Website:</b> ${escapeHtml(params.websiteName)}
<b>URL:</b> ${escapeHtml(params.url)}
<b>Status:</b> ❌ DOWN
<b>Error:</b> ${escapeHtml(statusStr)} - ${escapeHtml(params.errorReason)}
<b>Response Time:</b> ${params.responseTimeMs ? `${params.responseTimeMs} ms` : "Timeout"}
<b>Detected At:</b> ${formattedTime}

<i>Your website is currently unavailable. UptimeX is monitoring recovery.</i>`;
}

/**
 * Format recovery alert message
 */
export function formatRecoveryAlert(params: {
  websiteName: string;
  url: string;
  durationSeconds?: number | null;
  recoveredAt: Date;
  responseTimeMs?: number;
}): string {
  const durationText = params.durationSeconds
    ? `${Math.round(params.durationSeconds / 60)} minutes`
    : "less than 1 minute";

  return `✅ <b>UPTIMEX RECOVERY: WEBSITE ONLINE</b>

<b>Website:</b> ${escapeHtml(params.websiteName)}
<b>URL:</b> ${escapeHtml(params.url)}
<b>Status:</b> 🟢 OPERATIONAL
<b>Recovered At:</b> ${params.recoveredAt.toUTCString()}
<b>Downtime Duration:</b> ${durationText}
<b>Response Time:</b> ${params.responseTimeMs || 0} ms

<i>Your website has recovered and is responding normally again.</i>`;
}

/**
 * Format SSL certificate warning alert
 */
export function formatSslWarningAlert(params: {
  websiteName: string;
  url: string;
  daysRemaining: number;
  validTo: Date;
  issuer?: string | null;
}): string {
  return `⚠️ <b>UPTIMEX SSL EXPIRATION WARNING</b>

<b>Website:</b> ${escapeHtml(params.websiteName)}
<b>URL:</b> ${escapeHtml(params.url)}
<b>Days Remaining:</b> <b>${params.daysRemaining} days</b>
<b>Expiration Date:</b> ${params.validTo.toDateString()}
<b>Issuer:</b> ${escapeHtml(params.issuer || "Unknown")}

<i>Please renew your SSL certificate soon to prevent downtime and browser warnings.</i>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
