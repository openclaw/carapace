import { For, Show, createSignal } from "solid-js";
import {
  Button,
  Checkbox,
  IconButton,
  SettingsDisclosure,
  SettingsSelect,
  type AgentOption,
  type Session,
} from "@openclaw/carapace";
export const groupModes = ["None", "Custom groups", "Person", "Channel", "Kind", "Agent", "Date"];
export const filterDefaults = {
  global: true,
  unknown: false,
  minutes: "",
  limit: "50",
  by: "Date",
  column: "Updated",
  ascending: false,
};
export type Filters = typeof filterDefaults;
export function activeFilters(v: Filters) {
  return [v.limit.trim() !== "50", v.minutes.trim() !== "", !v.global, v.unknown].filter(Boolean)
    .length;
}
function ageInMinutes(time: string) {
  if (time === "now") return 0;
  const value = Number.parseInt(time, 10);
  if (time.endsWith("d")) return value * 1440;
  if (time.endsWith("h")) return value * 60;
  return value;
}
export function sessionResults(
  rows: Session[],
  settings: Filters,
  pinned: string[],
  active: boolean,
  groupByDate?: (item: Session) => string,
) {
  const filtered = rows.filter(
    (row) =>
      (!active ||
        !Number(settings.minutes) ||
        ageInMinutes(row.time) <= Number(settings.minutes)) &&
      (settings.global || row.id !== "global") &&
      (settings.unknown || row.id !== "unknown"),
  );
  filtered.sort((a, b) => {
    const order =
      settings.column === "Session"
        ? a.title.localeCompare(b.title)
        : ageInMinutes(b.time) - ageInMinutes(a.time);
    return settings.ascending ? order : -order;
  });
  const result = filtered.slice(0, Math.max(0, Number(settings.limit) || filtered.length));
  const groups = new Map<string, Session[]>();
  const name = (item: Session) => {
    switch (settings.by) {
      case "Custom groups":
        return item.detail?.split(" · ")[0] ?? "No group";
      case "Person":
        return item.creator?.name ?? "Unassigned";
      case "Channel":
        return item.detail?.split(" · ")[1]?.replace(/^via /, "") ?? "Web";
      case "Kind":
        return item.detail?.includes("automation") ? "Automation" : "Chat";
      case "Agent":
        return item.owner.name;
      case "None":
        return "";
      default:
        return groupByDate?.(item) ?? (item.time.endsWith("d") ? "Earlier" : "Today");
    }
  };
  for (const row of result) {
    const key = pinned.includes(row.id) ? "Pinned" : name(row);
    const collection = groups.get(key) ?? [];
    collection.push(row);
    groups.set(key, collection);
  }
  return Array.from(groups, ([label, data]) => ({ label, data })).sort(
    (a, b) => Number(b.label === "Pinned") - Number(a.label === "Pinned"),
  );
}
export function FilterFields(props: {
  phone: boolean;
  agents: readonly AgentOption[];
  agent: string;
  onAgent: (id: string) => void;
  groups: string[];
  group: string;
  onGroup: (value: string) => void;
  owner: string;
  onOwner: (value: string) => void;
  active: boolean;
  options: Filters;
  change: (value: Filters) => void;
  onRefresh: () => void;
}) {
  const set = (next: Partial<Filters>) => props.change({ ...props.options, ...next });
  const [refreshing, refresh] = createSignal(false);
  const choices = (items: string[], placeholder?: string) => [
    ...(placeholder ? [{ value: "", label: placeholder }] : []),
    ...items.map((label) => ({ value: label, label })),
  ];
  return (
    <div class="sessions-filter-popover__panel">
      <div class="sessions-filter-popover__section">
        <div class="sessions-filter-popover__grid">
          <Show when={props.phone}>
            <label class="sessions-filter-popover__label" for="sessions-filter-agent">
              Agent
            </label>
            <SettingsSelect
              id="sessions-filter-agent"
              class="sessions-filter-popover__select"
              disabled={props.agents.length === 0}
              value={props.agents.length ? props.agent : ""}
              options={props.agents.length ? props.agents : [{ value: "", label: "No agents" }]}
              onChange={(e) => props.onAgent(e.currentTarget.value)}
            />
          </Show>
          <label class="sessions-filter-popover__label" for="sessions-filter-group">
            Group
          </label>
          <SettingsSelect
            id="sessions-filter-group"
            class="sessions-filter-popover__select"
            value={props.group}
            options={choices(props.groups, "All groups")}
            onChange={(e) => props.onGroup(e.currentTarget.value)}
          />
          <label class="sessions-filter-popover__label" for="sessions-filter-person">
            Person
          </label>
          <SettingsSelect
            id="sessions-filter-person"
            class="sessions-filter-popover__select"
            value={props.owner}
            options={choices(["Maya", "Jonas", "Priya"], "Everyone")}
            onChange={(e) => props.onOwner(e.currentTarget.value)}
          />
          <span
            class="sessions-filter-popover__label sessions-filter-popover__label--top"
            id="sessions-filter-include"
          >
            Also show
          </span>
          <div
            class="sessions-filter-popover__options"
            role="group"
            aria-labelledby="sessions-filter-include"
          >
            <For
              each={
                [
                  ["global", "includeGlobal", "Global session", "Shared by all senders"],
                  ["unknown", "includeUnknown", "Unknown sender", "No identifiable sender"],
                ] as const
              }
            >
              {([key, id, label, hint]) => (
                <div class="sessions-filter-popover__option">
                  <label class="sessions-filter-popover__check">
                    <Checkbox
                      name={id}
                      checked={props.options[key]}
                      aria-describedby={"sessions-filter-" + id + "-hint"}
                      onChange={(e) => set({ [key]: e.currentTarget.checked })}
                    />
                    <span>{label}</span>
                  </label>
                  <span
                    class="sessions-filter-popover__hint"
                    id={"sessions-filter-" + id + "-hint"}
                  >
                    {hint}
                  </span>
                </div>
              )}
            </For>
          </div>
        </div>
        <SettingsDisclosure
          quiet
          class="sessions-filter-popover__more"
          title="More"
          open={!!props.options.minutes || props.options.limit !== "50"}
        >
          <div class="sessions-filter-popover__grid">
            <For each={["minutes", "limit"] as const}>
              {(key) => (
                <>
                  <label class="sessions-filter-popover__label" for={"sessions-filter-" + key}>
                    {key === "minutes" ? "Updated within" : "Limit"}
                  </label>
                  <input
                    class="settings-input sessions-filter-popover__input"
                    id={"sessions-filter-" + key}
                    inputmode="numeric"
                    placeholder={key === "minutes" ? "min" : undefined}
                    disabled={key === "minutes" && !props.active}
                    value={props.options[key]}
                    onInput={(e) => set({ [key]: e.currentTarget.value })}
                  />
                </>
              )}
            </For>
          </div>
        </SettingsDisclosure>
      </div>
      <div class="sessions-filter-popover__section">
        <div class="sessions-filter-popover__heading">View</div>
        <div class="sessions-filter-popover__grid">
          <label class="sessions-filter-popover__label" for="sessions-filter-group-by">
            Group by
          </label>
          <SettingsSelect
            id="sessions-filter-group-by"
            class="sessions-filter-popover__select"
            value={props.options.by}
            options={choices(groupModes)}
            onChange={(e) => set({ by: e.currentTarget.value })}
          />
          <label class="sessions-filter-popover__label" for="sessions-filter-sort">
            Sort
          </label>
          <div class="sessions-filter-popover__sort">
            <SettingsSelect
              id="sessions-filter-sort"
              class="sessions-filter-popover__select"
              value={props.options.column}
              options={choices(["Updated", "Session"])}
              onChange={(e) => set({ column: e.currentTarget.value })}
            />
            <IconButton
              class="sessions-filter-popover__direction"
              label="Ascending"
              icon={props.options.ascending ? "arrowUp" : "arrowDown"}
              tooltip={props.options.ascending ? "Ascending" : "Descending"}
              pressed={props.options.ascending}
              onClick={() => set({ ascending: !props.options.ascending })}
            />
          </div>
        </div>
      </div>
      <div class="sessions-filter-popover__footer">
        <Button
          kind="ghost"
          class="sessions-toolbar__refresh"
          size="sm"
          busy={refreshing()}
          icon="refresh"
          onClick={() => {
            refresh(true);
            setTimeout(() => {
              props.onRefresh();
              refresh(false);
            }, 320);
          }}
        >
          Refresh
        </Button>
      </div>
    </div>
  );
}
