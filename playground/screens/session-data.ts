import type { Session } from "@openclaw/carapace";
import { hubSessions, makers, roster } from "../roster.ts";

export const sessionData: Session[] = [
  ...hubSessions
    .filter((s) => s.id !== "recent" && !s.archived)
    .map((s) =>
      s.id === "digest"
        ? { ...s, title: "Weekly support digest: pairing, access and onboarding" }
        : s,
    ),
  {
    id: "empty-states",
    title: "Review empty state components for grouped lists",
    time: "26h",
    owner: roster[1].person,
    creator: makers[0],
    detail: "Design",
    branch: "ui/empty-states",
  },
  {
    id: "channels",
    title: "Compare channel account behavior in isolated environments",
    time: "3d",
    owner: roster[6].person,
    creator: makers[1],
    detail: "Research · mac-mini-office",
  },
  {
    id: "migration",
    title: "Plan the migration for older workspace configs",
    time: "4d",
    owner: roster[3].person,
    creator: makers[2],
    detail: "Operations",
  },
  {
    id: "onboarding",
    title: "Desktop onboarding: simplify the credential choice screen",
    time: "5d",
    owner: roster[2].person,
    creator: makers[0],
    detail: "Design",
    branch: "design/onboarding-credentials",
  },
  { id: "main", title: "Molty", time: "9d", owner: roster[3].person },
  ...hubSessions.filter((s) => s.archived),
];
export const dayGroup = (item: Session) => {
  if (item.time === "now") return "Today";
  if (["digest", "tests", "empty-states"].includes(item.id)) return "Yesterday";
  if (["channels", "migration", "onboarding"].includes(item.id)) return "This week";
  return item.time.endsWith("d") ? "Older" : "Today";
};
