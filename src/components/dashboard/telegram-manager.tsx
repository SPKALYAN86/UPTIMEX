"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, CheckCircle2, AlertCircle, Copy, Check, ExternalLink, Unlink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

interface TelegramManagerProps {
  initialIntegration: any;
  initialPreferences: any;
}

export function TelegramManager({
  initialIntegration,
  initialPreferences,
}: TelegramManagerProps) {
  const router = useRouter();
  const [integration, setIntegration] = useState(initialIntegration);
  const [preferences, setPreferences] = useState(
    initialPreferences || {
      notifyOnDowntime: true,
      notifyOnRecovery: true,
      notifyOnRepeatedFailures: true,
      notifyOnHighLatency: false,
      notifyOnSslExpiry: true,
      cooldownMinutes: 15,
    }
  );

  const [loading, setLoading] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  const handleSendTest = async () => {
    setSendingTest(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccess("Test alert delivered successfully to your Telegram chat!");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSendingTest(false);
    }
  };

  // Manual connect inputs
  const [botToken, setBotToken] = useState("");
  const [chatId, setChatId] = useState("");

  // One-click pairing state
  const [pairingCode, setPairingCode] = useState(integration?.pairingCode || "");

  const handleGeneratePairingCode = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPairingCode(data.pairingCode);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleManualConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botToken, chatId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess("Telegram bot successfully verified and connected! Test message delivered.");
      setBotToken("");
      setChatId("");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setSavingPrefs(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccess("Notification alert preferences updated successfully.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm("Are you sure you want to disconnect Telegram notifications?")) {
      return;
    }
    setLoading(true);
    try {
      await fetch("/api/telegram", { method: "DELETE" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Alert status notification */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-3">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Integration Status Banner */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`h-12 w-12 rounded-xl flex items-center justify-center ${
              integration?.isConnected
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-zinc-800/80 text-zinc-400 border border-zinc-700/60"
            }`}
          >
            <Send className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-base font-bold text-zinc-100">Telegram Bot Integration</h3>
              {integration?.isConnected ? (
                <Badge variant="success">Connected & Verified</Badge>
              ) : (
                <Badge variant="outline">Not Connected</Badge>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {integration?.isConnected
                ? `Paired to Chat ID ${integration.chatId} via @${integration.botUsername || "Bot"}`
                : "Connect your Telegram account to receive instant push alerts whenever downtime occurs."}
            </p>
          </div>
        </div>

        {integration?.isConnected && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={handleSendTest}
              disabled={sendingTest}
              className="text-xs bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold gap-1.5 shadow-sm"
            >
              <Send className={`h-3.5 w-3.5 ${sendingTest ? "animate-spin" : ""}`} />
              {sendingTest ? "Sending Test..." : "Send Test Alert"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDisconnect}
              disabled={loading}
              className="text-xs text-red-400 border-red-500/30 hover:bg-red-500/10 gap-1.5"
            >
              <Unlink className="h-3.5 w-3.5" />
              Disconnect
            </Button>
          </div>
        )}
      </div>

      {/* Connection Methods (if not connected) */}
      {!integration?.isConnected && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Option A: Fast Pairing Code */}
          <Card className="bg-zinc-900/60 border-zinc-800/80">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Option A: Instant Pairing Code</CardTitle>
              <CardDescription className="text-xs">
                Pair using our official Telegram bot webhook in one click.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <ol className="list-decimal list-inside space-y-2 text-zinc-300">
                <li>Generate your secure one-time pairing token.</li>
                <li>Open the Telegram bot and send the code or click the link.</li>
                <li>Your account will be instantly paired!</li>
              </ol>

              {pairingCode ? (
                <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 text-center space-y-2">
                  <span className="text-[11px] font-mono uppercase text-zinc-500 block">
                    Your One-Time Pairing Code
                  </span>
                  <div className="text-2xl font-bold font-mono tracking-widest text-emerald-400">
                    {pairingCode}
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Send <code className="text-zinc-200">/start {pairingCode}</code> to your Telegram bot.
                  </p>
                </div>
              ) : (
                <Button
                  onClick={handleGeneratePairingCode}
                  disabled={loading}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs"
                >
                  Generate Pairing Code
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Option B: Custom BotFather Token */}
          <Card className="bg-zinc-900/60 border-zinc-800/80">
            <form onSubmit={handleManualConnect}>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Option B: Custom BotFather Token</CardTitle>
                <CardDescription className="text-xs">
                  Connect your own dedicated branded Telegram bot.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="botToken" className="text-xs">Telegram Bot Token</Label>
                  <Input
                    id="botToken"
                    type="password"
                    placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                    value={botToken}
                    onChange={(e) => setBotToken(e.target.value)}
                    required
                  />
                  <p className="text-[10px] text-zinc-500">Stored using AES-256-GCM encryption at rest.</p>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="chatId" className="text-xs">Your Telegram Chat ID</Label>
                  <Input
                    id="chatId"
                    placeholder="e.g. 987654321"
                    value={chatId}
                    onChange={(e) => setChatId(e.target.value)}
                    required
                  />
                  <p className="text-[10px] text-zinc-500">
                    Send a message to your bot first, or use @userinfobot to find your ID.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs mt-2"
                >
                  {loading ? "Verifying..." : "Verify & Connect Bot"}
                </Button>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

      {/* Notification Categories & Preferences */}
      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Alert Preferences & Cooldown</CardTitle>
          <CardDescription className="text-xs text-zinc-400">
            Select which events trigger Telegram messages and prevent alert flooding.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-zinc-800/60">
            <div>
              <span className="text-sm font-medium text-zinc-200">Website Downtime Alerts</span>
              <p className="text-xs text-zinc-500">Send instant alert when consecutive health checks fail.</p>
            </div>
            <Switch
              checked={preferences.notifyOnDowntime}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, notifyOnDowntime: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between py-2 border-b border-zinc-800/60">
            <div>
              <span className="text-sm font-medium text-zinc-200">Website Recovery Alerts</span>
              <p className="text-xs text-zinc-500">Notify when an endpoint is back online and stable.</p>
            </div>
            <Switch
              checked={preferences.notifyOnRecovery}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, notifyOnRecovery: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between py-2 border-b border-zinc-800/60">
            <div>
              <span className="text-sm font-medium text-zinc-200">SSL Certificate Expiration Alerts</span>
              <p className="text-xs text-zinc-500">Notify at 30, 14, 7, and 3 days before certificate expiry.</p>
            </div>
            <Switch
              checked={preferences.notifyOnSslExpiry}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, notifyOnSslExpiry: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between py-2 border-b border-zinc-800/60">
            <div>
              <span className="text-sm font-medium text-zinc-200">Weekly Performance Summary</span>
              <p className="text-xs text-zinc-500">Receive weekly uptime percentage report.</p>
            </div>
            <Switch
              checked={preferences.weeklyReport}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, weeklyReport: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <span className="text-sm font-medium text-zinc-200">Alert Cooldown Window</span>
              <p className="text-xs text-zinc-500">Minimum delay before re-alerting for the same continuing outage.</p>
            </div>
            <select
              value={preferences.cooldownMinutes}
              onChange={(e) =>
                setPreferences({ ...preferences, cooldownMinutes: Number(e.target.value) })
              }
              className="h-9 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-1 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            >
              <option value={5}>5 minutes</option>
              <option value={15}>15 minutes (Recommended)</option>
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              onClick={handleSavePreferences}
              disabled={savingPrefs}
              className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs"
            >
              {savingPrefs ? "Saving..." : "Save Preferences"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
