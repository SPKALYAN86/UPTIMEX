import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { encryptText } from "@/lib/security/crypto";
import { TelegramBotClient, getTelegramClientForUser } from "@/lib/telegram/bot";

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const integration = await prisma.telegramIntegration.findUnique({
      where: { userId: session.userId },
      select: {
        isConnected: true,
        botUsername: true,
        chatId: true,
        chatTitle: true,
        pairingCode: true,
        pairingExpiresAt: true,
        pairedAt: true,
        lastTestedAt: true,
      },
    });

    const preferences = await prisma.notificationPreference.findUnique({
      where: { userId: session.userId },
    });

    return NextResponse.json({ integration, preferences });
  } catch (err: any) {
    console.error("GET telegram error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { botToken, chatId, preferences, action } = body;

    // Send Test Message action
    if (action === "test") {
      const { client, chatId: userChatId } = await getTelegramClientForUser(session.userId);
      if (!client || !userChatId) {
        return NextResponse.json(
          { error: "Telegram is not connected yet. Please connect your bot first." },
          { status: 400 }
        );
      }

      const testMsg = `🧪 <b>UPTIMEX TEST NOTIFICATION</b>\n\n` +
        `Your Telegram bot integration is active and working properly!\n\n` +
        `• <b>Timestamp:</b> ${new Date().toUTCString()}\n` +
        `• <b>Chat ID:</b> <code>${userChatId}</code>\n\n` +
        `<i>You will receive real-time alerts whenever any monitored website experiences downtime or recovers.</i>`;

      try {
        await client.sendMessage({ chatId: userChatId, text: testMsg });
        await prisma.notificationLog.create({
          data: {
            userId: session.userId,
            channel: "TELEGRAM",
            recipient: userChatId,
            eventType: "TEST",
            title: "UptimeX Telegram Test Notification",
            message: testMsg,
            status: "SENT",
          },
        });
        return NextResponse.json({ message: "Test alert delivered successfully to your Telegram chat!" });
      } catch (err: any) {
        await prisma.notificationLog.create({
          data: {
            userId: session.userId,
            channel: "TELEGRAM",
            recipient: userChatId,
            eventType: "TEST",
            title: "UptimeX Telegram Test Notification",
            message: testMsg,
            status: "FAILED",
            error: err.message,
          },
        });
        return NextResponse.json({ error: `Telegram delivery failed: ${err.message}` }, { status: 500 });
      }
    }

    // If updating preferences only
    if (preferences) {
      await prisma.notificationPreference.upsert({
        where: { userId: session.userId },
        update: {
          notifyOnDowntime: preferences.notifyOnDowntime,
          notifyOnRecovery: preferences.notifyOnRecovery,
          notifyOnRepeatedFailures: preferences.notifyOnRepeatedFailures,
          notifyOnHighLatency: preferences.notifyOnHighLatency,
          notifyOnSslExpiry: preferences.notifyOnSslExpiry,
          dailySummary: preferences.dailySummary,
          weeklyReport: preferences.weeklyReport,
          cooldownMinutes: preferences.cooldownMinutes,
        },
        create: {
          userId: session.userId,
          notifyOnDowntime: preferences.notifyOnDowntime ?? true,
          notifyOnRecovery: preferences.notifyOnRecovery ?? true,
          notifyOnRepeatedFailures: preferences.notifyOnRepeatedFailures ?? true,
          notifyOnHighLatency: preferences.notifyOnHighLatency ?? false,
          notifyOnSslExpiry: preferences.notifyOnSslExpiry ?? true,
          cooldownMinutes: preferences.cooldownMinutes ?? 15,
        },
      });
      return NextResponse.json({ message: "Notification preferences updated" });
    }

    // Direct connect with Bot Token + Chat ID
    if (botToken && chatId) {
      const client = new TelegramBotClient(botToken);
      const botInfo = await client.getMe();

      if (!botInfo.ok) {
        return NextResponse.json(
          { error: "Invalid Telegram bot token. Could not connect to Telegram API." },
          { status: 400 }
        );
      }

      // Test send message
      try {
        await client.sendMessage({
          chatId,
          text: `🎉 <b>UptimeX Connected Successfully!</b>\n\nYour Telegram chat is now paired to receive website downtime and recovery notifications.`,
        });
      } catch (sendErr: any) {
        return NextResponse.json(
          {
            error: `Failed to deliver test message to Chat ID ${chatId}. Make sure you have started a conversation with the bot first (@${botInfo.result.username}).`,
          },
          { status: 400 }
        );
      }

      const encryptedToken = encryptText(botToken);

      const integration = await prisma.telegramIntegration.upsert({
        where: { userId: session.userId },
        update: {
          botTokenEncrypted: encryptedToken,
          botUsername: botInfo.result.username,
          chatId: String(chatId),
          isConnected: true,
          pairedAt: new Date(),
          lastTestedAt: new Date(),
        },
        create: {
          userId: session.userId,
          botTokenEncrypted: encryptedToken,
          botUsername: botInfo.result.username,
          chatId: String(chatId),
          isConnected: true,
          pairedAt: new Date(),
          lastTestedAt: new Date(),
        },
      });

      return NextResponse.json({
        message: "Telegram successfully connected and verified",
        botUsername: botInfo.result.username,
      });
    }

    // Option B: Generate pairing code for webhook pairing
    const pairingCode = `UPX-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await prisma.telegramIntegration.upsert({
      where: { userId: session.userId },
      update: {
        pairingCode,
        pairingExpiresAt: expiresAt,
      },
      create: {
        userId: session.userId,
        pairingCode,
        pairingExpiresAt: expiresAt,
      },
    });

    const defaultBot = process.env.TELEGRAM_BOT_USERNAME || "UptimeXBot";

    return NextResponse.json({
      pairingCode,
      expiresAt,
      pairingUrl: `https://t.me/${defaultBot}?start=${pairingCode}`,
    });
  } catch (err: any) {
    console.error("POST telegram error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.telegramIntegration.updateMany({
      where: { userId: session.userId },
      data: {
        isConnected: false,
        chatId: null,
        botTokenEncrypted: null,
      },
    });

    return NextResponse.json({ message: "Telegram disconnected successfully" });
  } catch (err: any) {
    console.error("DELETE telegram error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
