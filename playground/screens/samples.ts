export const labs = [
  {
    title: "Decision assistance",
    summary: "Enable experimental assistance from your configured Decision model.",
    active: false,
  },
  {
    title: "Usage-ranked tool index",
    summary:
      "Prefer frequently and recently used tools in Code Mode, Tool Search, and MCP tool directory prompt indexes. Off by default. Stores tool IDs, scores, and timestamps for 90 days in operator-owned storage, excluding incognito sessions. Changes apply at the next prompt-prefix boundary. Inspect, import, or reset with openclaw tools usage.",
    active: false,
  },
  {
    title: "Composer predictions",
    summary:
      "Suggest a next message after a reply in the active conversation. Adds a tool-free model call using conversation context. Tab accepts the suggestion into your draft; it never sends automatically. Off by default.",
    active: false,
  },
  {
    title: "Speech bubbles",
    summary:
      "Try speech bubbles with compact tool activity. Home uses bubbles by default while enabled; each browser keeps its explicit conversation choices. Disabling this lab restores the standard view without clearing those choices.",
    active: false,
  },
  {
    title: "Audio recordings",
    summary:
      "Use the microphone in Chat and New Session to send your voice to an audio-capable model instead of dictating text.",
    active: false,
  },
  {
    title: "Desktop on the computer running OpenClaw",
    summary:
      "Watch and control the computer running OpenClaw from the Desktop panel through its existing VNC or Screen Sharing server.",
    active: false,
  },
  {
    title: "OpenClaw ID remote access",
    summary:
      "Open this claw from your other devices and invite people. To get started, sign in from the account menu and choose Turn on remote access. Manage who has access on the Access page. While off, this feature does not contact OpenClaw ID.",
    active: false,
  },
  {
    title: "Cloud device desktop",
    summary:
      "Watch and control cloud device desktops from Crabbox AWS, Azure, or Hetzner profiles with desktop support enabled.",
    active: false,
  },
] as const;
export const projects = [
  {
    title: "carapace",
    state: "design",
    facts: ["openclaw/carapace", "Cloned", "~/.openclaw/projects/carapace"],
  },
  {
    title: "clawhub",
    state: "maintainers, research",
    facts: ["openclaw/clawhub", "~/Code/clawhub"],
  },
  {
    title: "openclaw",
    state: "design, maintainers, research",
    facts: ["openclaw/openclaw", "~/Code/openclaw"],
  },
  {
    title: "openclaw.ai",
    state: "design",
    facts: ["openclaw/openclaw.ai", "Cloned", "~/.openclaw/projects/openclaw.ai"],
  },
  {
    title: "workspace",
    facts: ["Molty", "~/.openclaw/workspace"],
  },
  {
    title: "workspace-lumen",
    facts: ["Lumen", "~/.openclaw/workspace-lumen"],
  },
  {
    title: "workspace-scout",
    facts: ["Scout", "~/.openclaw/workspace-scout"],
  },
] as const;
export const worktrees = [
  {
    title: "control-ui-inventory",
    state: "59m",
    facts: [
      "design/control-ui-inventory",
      "openclaw",
      "Control UI page inventory and interaction patterns",
    ],
  },
  {
    title: "nav-labels",
    state: "2h",
    facts: [
      "research/nav-labels",
      "openclaw",
      "Research journal: navigation labels and information architecture",
    ],
  },
  {
    title: "activity-reconnect",
    state: "2h",
    facts: [
      "fix/activity-reconnect",
      "openclaw",
      "Investigate inconsistent rows in activity after reconnect",
    ],
  },
  {
    title: "wb-card-1187",
    state: "4h",
    facts: ["workboard/card-1187-search-ranking", "clawhub", "Workboard"],
  },
  {
    title: "release-2026-12",
    state: "20h",
    facts: ["release/2026.12", "openclaw"],
  },
  {
    title: "gpui-shell-spike",
    facts: ["spike/gpui-shell", "openclaw"],
    error: "Cleanup stopped: Save the nested Git repository outside this worktree before retrying.",
  },
  {
    title: "onboarding-credentials",
    facts: [
      "design/onboarding-credentials",
      "openclaw",
      "Desktop onboarding: simplify the credential choice screen",
    ],
  },
  {
    title: "site-hero",
    facts: ["design/site-hero", "openclaw.ai"],
  },
] as const;
