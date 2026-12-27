import type { Person } from "@openclaw/carapace";
export const people = [
  { name: "Maya Chen", color: "#7056aa", presence: "online" },
  { name: "Leo Silva", color: "#54757d", presence: "idle" },
  { name: "Olivia King", color: "#ac684b", presence: "offline" },
  { name: "Samira", color: "#448060", presence: "online" },
  { name: "Nico", color: "#5b76a6" },
] satisfies [Person, ...Person[]];
export const longTitle =
  "Review the changes to the release notes, localization, navigation and keyboard accessibility across all workspaces";
export const longText =
  "Applies to this browser only. Other devices keep their current settings until you update them individually.";
