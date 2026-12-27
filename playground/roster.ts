import type { AgentOption, Session } from "@openclaw/carapace";

const portrait = (sky: string, ground: string, face: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x2="0" y2="1"><stop offset="0%" stop-color="${sky}"/><stop offset="100%" stop-color="${ground}"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="26" r="11" fill="${face}"/><path d="M10 64c2-14 11-21 22-21s20 7 22 21Z" fill="${face}"/></svg>`,
  );
const agent = (value: string, name: string, emoji: string, image?: string): AgentOption => ({
  value,
  label: name,
  person: { name, emoji, image },
});
export const roster = [
  { value: "all", label: "All agents", icon: "users", person: { name: "All agents" } },
  agent("beaker", "Beaker", "🧪"),
  agent("lumen", "Lumen", "🎨", portrait("#d9b48c", "#8a5f3f", "#3b2a20")),
  agent("main", "Molty", "🦞"),
  agent("pine", "Pine", "🌲"),
  agent("relay", "Relay", "📮"),
  agent("scout", "Scout", "🔍"),
] satisfies [AgentOption, ...AgentOption[]];
export const makers = [
  { name: "Jonas", hue: 263, initials: "J" },
  { name: "Maya", image: portrait("#9cc3d8", "#3f6d8a", "#1f3442") },
  { name: "Priya", image: portrait("#d6ae86", "#93653f", "#42302a") },
];
export const hubSessions: [Session, ...Session[]] = [
  {
    id: "family",
    title: "Family trip to Lisbon: flights, stays and the dinner list",
    detail: "Personal · via WhatsApp",
    owner: roster[3].person,
    creator: makers[0],
    time: "12m",
    unread: true,
    viewerUnread: false,
  },
  {
    id: "briefing",
    title: "Morning briefing",
    detail: "Personal · via automation",
    owner: roster[3].person,
    creator: makers[1],
    time: "2h",
  },
  {
    id: "inventory",
    title: "Control UI page inventory and interaction patterns",
    detail: "Design",
    branch: "design/control-ui-inventory",
    owner: roster[2].person,
    creator: makers[1],
    time: "4m",
    active: true,
    children: [
      {
        id: "agent:lumen:subagent:inventory-sessions",
        detail: "Example A",
        title: "Inventory Sessions, Activity and Workboard",
        owner: roster[2].person,
        time: "3m",
        active: true,
      },
      {
        id: "agent:lumen:subagent:inventory-agents",
        detail: "Example B",
        title: "Inventory Agents, Automations and Skills",
        owner: roster[2].person,
        time: "6m 41s",
      },
      {
        id: "agent:lumen:subagent:inventory-channels",
        detail: "Example C",
        title: "Inventory Channels, Devices and Knowledge",
        owner: roster[2].person,
        time: "7m",
        failed: true,
      },
    ],
  },
  {
    id: "journal",
    title: "Research journal: navigation labels and information architecture",
    owner: roster[6].person,
    creator: makers[0],
    detail: "Research",
    branch: "research/nav-labels",
    time: "40m",
  },
  {
    id: "reconnect",
    title: "Investigate inconsistent rows in activity after reconnect",
    owner: roster[1].person,
    creator: makers[2],
    detail: "Operations",
    branch: "fix/activity-reconnect",
    time: "1h",
    failed: true,
  },
  {
    id: "release",
    title: "Prepare the design systems changelog for the next release",
    owner: roster[2].person,
    creator: makers[1],
    detail: "Release",
    time: "2h",
  },
  {
    id: "triage",
    title: "Triage #support-escalations for the week",
    owner: roster[5].person,
    creator: makers[2],
    detail: "Operations · via Discord",
    time: "3h",
  },
  {
    id: "digest",
    title: "Weekly support digest: pairing, devices and onboarding",
    owner: roster[4].person,
    detail: "Release · via automation",
    time: "5h",
  },
  {
    id: "tests",
    title: "Audit notification badges across active and archived sessions",
    owner: roster[2].person,
    creator: makers[2],
    detail: "Design",
    time: "20h",
  },
  {
    id: "recent",
    title: "Review translation coverage",
    owner: roster[3].person,
    detail: "Personal · Web",
    time: "2m",
  },
  {
    id: "older",
    title: "Plan the weekly engineering update",
    owner: roster[3].person,
    detail: "Release",
    time: "2d",
    archived: true,
  },
];
