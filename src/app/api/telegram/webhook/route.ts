import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { TelegramBotClient } from "@/lib/telegram/bot";

export async function POST(req: NextRequest) {
  try {
    const update = await req.json();

    if (!update.message || !update.message.text) {
      return NextResponse.json({ ok: true });
    }

    const chatId = String(update.message.chat.id);
    const text = update.message.text.trim();
    const botToken = process.env.TELEGRAM_BOT_TOKEN;

    const botClient = botToken ? new TelegramBotClient(botToken) : null;

    // Check if pairing command: /start UPX-XXXXXX
    if (text.startsWith("/start UPX-") || text.startsWith("UPX-")) {
      const code = text.replace("/start", "").trim();

      const integration = await prisma.telegramIntegration.findFirst({
        where: {
          pairingCode: code,
          pairingExpiresAt: { gt: new Date() },
        },
        include: { user: true },
      });

      if (integration) {
        await prisma.telegramIntegration.update({
          where: { id: integration.id },
          data: {
            chatId,
            chatTitle: update.message.chat.title || update.message.from?.first_name || "Personal Chat",
            isConnected: true,
            pairedAt: new Date(),
            pairingCode: null,
            pairingExpiresAt: null,
          },
        });

        if (botClient) {
          await botClient.sendMessage({
            chatId,
            text: `✅ <b>Account Successfully Connected!</b>\n\nWelcome ${integration.user.name || "Developer"}. This chat will now receive instant downtime and recovery alerts from UptimeX.`,
          });
        }
      } else {
        if (botClient) {
          await botClient.sendMessage({
            chatId,
            text: `❌ <b>Invalid or Expired Pairing Code</b>\n\nPlease generate a new pairing code from your UptimeX dashboard under Telegram Integration.`,
          });
        }
      }
    } else if (text === "/status") {
      // Find connected user
      const integration = await prisma.telegramIntegration.findFirst({
        where: { chatId, isConnected: true },
        include: {
          user: {
            include: {
              websites: {
                select: { name: true, currentStatus: true, url: true },
              },
            },
          },
        },
      });

      if (!integration) {
        if (botClient) {
          await botClient.sendMessage({
            chatId,
            text: `⚠️ This chat is not connected to any UptimeX account. Go to your UptimeX settings to connect.`,
          });
        }
      } else {
        const sites = integration.user.websites;
        const total = sites.length;
        const up = sites.filter((s) => s.currentStatus === "OPERATIONAL").length;
        const down = sites.filter((s) => s.currentStatus === "DOWN").length;

        const summary = `📊 <b>UptimeX Status Overview</b>\n\n` +
          `<b>Total Websites:</b> ${total}\n` +
          `🟢 <b>Operational:</b> ${up}\n` +
          `🔴 <b>Down:</b> ${down}\n\n` +
          sites
            .map((s) => `${s.currentStatus === "OPERATIONAL" ? "🟢" : "🔴"} <b>${s.name}</b> (${s.currentStatus})`)
            .join("\n");

        if (botClient) {
          await botClient.sendMessage({ chatId, text: summary });
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("Telegram webhook error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
