const discord = "./webui/discord.png";
const googlechat = "./webui/googlechat.png";
const imessage = "./webui/imessage.png";
const signal = "./webui/signal.png";
const slack = "./webui/slack.png";
const telegram = "./webui/telegram.png";
const whatsapp = "./webui/whatsapp.png";
const nostr = "./webui/nostr.png";
export const plugins = [
  {
    title: "Discord",
    summary: "Bridge agents into Discord servers and DMs.",
    letters: "DI",
    image: discord,
    colors: ["rgb(74, 222, 128)", "rgb(22, 101, 52)"],
    enabled: false,
  },
  {
    title: "Google Chat",
    summary: "OpenClaw Google Chat channel plugin for spaces and direct messages.",
    letters: "GC",
    image: googlechat,
    colors: ["rgb(34, 211, 238)", "rgb(14, 116, 144)"],
    enabled: true,
  },
  {
    title: "iMessage",
    summary: "OpenClaw iMessage channel plugin using imsg on a signed-in Mac.",
    letters: "IM",
    image: imessage,
    colors: ["rgb(251, 191, 36)", "rgb(180, 83, 9)"],
    enabled: true,
  },
  {
    title: "Memory Wiki",
    summary: "Long-term wiki-style memory for people and projects.",
    letters: "MW",
    colors: ["rgb(245, 158, 11)", "rgb(234, 88, 12)"],
    enabled: true,
  },
  {
    title: "Nostr",
    summary: "OpenClaw Nostr channel plugin for NIP-04 encrypted direct messages.",
    letters: "",
    image: nostr,
    enabled: true,
  },
  {
    title: "Signal",
    summary: "OpenClaw Signal channel plugin.",
    letters: "SI",
    image: signal,
    colors: ["rgb(74, 222, 128)", "rgb(22, 101, 52)"],
    enabled: true,
  },
  {
    title: "Slack",
    summary: "OpenClaw Slack channel plugin for channels, DMs, commands, and app events.",
    letters: "SL",
    image: slack,
    colors: ["rgb(251, 191, 36)", "rgb(180, 83, 9)"],
    enabled: true,
  },
  {
    title: "Telegram",
    summary: "OpenClaw Telegram channel plugin.",
    letters: "TE",
    image: telegram,
    colors: ["rgb(34, 211, 238)", "rgb(14, 116, 144)"],
    enabled: true,
  },
  {
    title: "WhatsApp",
    summary: "OpenClaw WhatsApp channel plugin for WhatsApp Web chats.",
    letters: "",
    image: whatsapp,
    enabled: true,
  },
] as const;
export const channels = [
  {
    title: "WhatsApp",
    summary: "Last message 215d ago",
    state: "Running",
    letters: "",
    image: whatsapp,
  },
  {
    title: "Telegram",
    summary: "Last message 215d ago",
    state: "Running",
    letters: "TE",
    image: telegram,
    colors: ["#22d3ee", "#0e7490"],
  },
  {
    title: "Discord",
    summary: "Discord Bot",
    state: "Needs attention",
    letters: "DI",
    image: discord,
    colors: ["#4ade80", "#166534"],
  },
  {
    title: "Slack",
    summary: "OpenClaw Slack channel plugin for channels, DMs, commands, and app events.",
    letters: "SL",
    image: slack,
    colors: ["#fbbf24", "#b45309"],
  },
  {
    title: "Signal",
    summary: "OpenClaw Signal channel plugin.",
    letters: "SI",
    image: signal,
    colors: ["#4ade80", "#166534"],
  },
  {
    title: "iMessage",
    summary: "OpenClaw iMessage channel plugin using imsg on a signed-in Mac.",
    letters: "IM",
    image: imessage,
    colors: ["#fbbf24", "#b45309"],
  },
  {
    title: "Google Chat",
    summary: "OpenClaw Google Chat channel plugin for spaces and direct messages.",
    letters: "GC",
    image: googlechat,
    colors: ["#22d3ee", "#0e7490"],
  },
  {
    title: "Nostr",
    summary: "OpenClaw Nostr channel plugin for NIP-04 encrypted direct messages.",
    letters: "",
    image: nostr,
  },
  {
    title: "More channels…",
    summary: "",
    letters: "+",
    colors: ["#64748b", "#1e293b"],
  },
] as const;
export const logs = [
  {
    time: "09:42:22 PM",
    level: "info",
    subsystem: "agents/runtime",
    message:
      "run finished session=agent:main:main durationMs=91234 inputTokens=18234 outputTokens=2210",
  },
  {
    time: "09:43:09 PM",
    level: "info",
    subsystem: "gateway",
    message: "Gateway listening on 127.0.0.1:18789 with 3 channels and 12 plugins.",
  },
  {
    time: "09:43:56 PM",
    level: "info",
    subsystem: "gateway/ws",
    message: "client connected conn=4f2a role=operator scopes=operator.read,operator.write",
  },
  {
    time: "09:44:43 PM",
    level: "debug",
    subsystem: "gateway/ws",
    message: "⇄ res ✓ sessions.list 42ms conn=4f2a",
  },
  {
    time: "09:45:30 PM",
    level: "trace",
    subsystem: "agents/runtime",
    message: "lane main: queue depth 0, active 1, draining next turn",
  },
  {
    time: "09:46:17 PM",
    level: "info",
    subsystem: "agents/runtime",
    message: "run started session=agent:main:main model=example/model-large thinking=medium",
  },
  {
    time: "09:47:04 PM",
    level: "debug",
    subsystem: "agents/tools",
    message: "tool call read path=docs/release-checklist.md bytes=18234 elapsed=12ms",
  },
  {
    time: "09:47:51 PM",
    level: "debug",
    subsystem: "agents/tools",
    message: 'tool call exec command="pnpm test --filter ui" cwd=/workspace/project timeout=120000',
  },
  {
    time: "09:48:38 PM",
    level: "warn",
    subsystem: "agents/tools",
    message:
      "exec output truncated at 200000 bytes; the transcript keeps the first and last 50000 bytes",
  },
  {
    time: "09:49:25 PM",
    level: "info",
    subsystem: "channels/telegram",
    message: "inbound message accepted chat=ops-room thread=none attachments=1",
  },
  {
    time: "09:50:12 PM",
    level: "warn",
    subsystem: "channels/telegram",
    message: "send retry 2/5 after 429 Too Many Requests; waiting 3s before the next attempt",
  },
  {
    time: "09:50:59 PM",
    level: "error",
    subsystem: "channels/slack",
    message: "socket mode disconnected: pong timeout after 30000ms; reconnecting with backoff 4s",
  },
  {
    time: "09:51:46 PM",
    level: "info",
    subsystem: "channels/slack",
    message: "socket mode reconnected after 4312ms",
  },
  {
    time: "09:52:33 PM",
    level: "debug",
    subsystem: "cron",
    message: "next wake in 842s for job morning-briefing (0 8 * * *, America/Sao_Paulo)",
  },
  {
    time: "09:53:20 PM",
    level: "info",
    subsystem: "cron",
    message:
      "job finished id=morning-briefing status=ok durationMs=48213 deliveredTo=telegram:ops-room",
  },
  {
    time: "09:54:07 PM",
    level: "error",
    subsystem: "cron",
    message: "job failed id=sync-calendar attempt=2: upstream returned 503 Service Unavailable",
  },
  {
    time: "09:54:54 PM",
    level: "debug",
    subsystem: "plugins",
    message: "plugin loaded id=browser version=2026.11.1 hooks=4 tools=9 elapsedMs=128",
  },
  {
    time: "09:55:41 PM",
    level: "warn",
    subsystem: "plugins",
    message: "plugin id=legacy-notes declares a deprecated manifest field: configSchema.uiHints",
  },
  {
    time: "09:56:28 PM",
    level: "trace",
    subsystem: "memory/sync",
    message: "embedding batch 14/40 size=64 provider=example-embeddings elapsedMs=311",
  },
  {
    time: "09:57:15 PM",
    level: "info",
    subsystem: "memory/sync",
    message: "index refreshed files=1284 chunks=9612 durationMs=7421",
  },
  {
    time: "09:58:02 PM",
    level: "warn",
    subsystem: "gateway/auth",
    message: "rejected pairing request from 192.0.2.44: device code expired 42s ago",
  },
  {
    time: "09:58:49 PM",
    level: "error",
    subsystem: "agents/runtime",
    message:
      "provider stream ended before the final message: ECONNRESET at https://api.example.com/v1/responses; retrying with the fallback model example/model-small",
  },
  {
    time: "09:59:36 PM",
    level: "fatal",
    subsystem: "gateway/canvas",
    message:
      "canvas host failed to bind 127.0.0.1:18793: EADDRINUSE; canvas tools stay unavailable until the Gateway restarts",
  },
  {
    time: "10:00:23 PM",
    level: "debug",
    subsystem: "gateway/ws",
    message: "⇄ res ✓ logs.tail 6ms conn=4f2a cursor=1048576 bytes=0",
  },
] as const;
