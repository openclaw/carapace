import { For, Show, createSignal } from "solid-js";
import { Dialog, Transcript, Icon, Menu, type RowData } from "@openclaw/carapace";

const conversations = [
  [
    "Release night marathon",
    "Review the release notes.",
    "The summary and the rollout schedule are ready for review.",
  ],
  ["Daily driver", "What is on my list?", "Two reviews and a follow-up about the new navigation."],
  [
    "Design review",
    "What changed in the filters?",
    "The active count stays visible when the popover closes.",
  ],
  ["Questions", "Can I try the interface offline?", "Yes, each example uses local sample data."],
] as const;
export type UsageRow = RowData & {
  sort: Record<"Cost" | "Errors" | "Messages" | "Recent" | "Tokens", number>;
};
export function UsageDetails(p: { row: UsageRow; close: () => void }) {
  const [open, show] = createSignal(false);
  const tokens = () =>
    p.row.sort.Tokens >= 1e9
      ? (p.row.sort.Tokens / 1e9).toFixed(1) + "B"
      : (p.row.sort.Tokens / 1e6).toFixed(1) + "M";
  const users = () => Math.floor(p.row.sort.Messages / 2);
  let trigger: HTMLAnchorElement | undefined;
  const draft = () => conversations.find(([label]) => label === p.row.label) ?? conversations[0];
  return (
    <div class="settings-group usage-panel session-detail-panel">
      <div class="session-detail-header">
        <div class="session-detail-header-left">
          <div class="session-detail-title">
            <span>{p.row.label}</span>
          </div>
        </div>
        <div class="session-detail-stats">
          <span>
            <strong>{tokens()}</strong> tokens
          </span>
          <span>
            <strong>${p.row.sort.Cost.toFixed(2)}</strong>
          </span>
        </div>
        <a
          href={"#" + p.row.id}
          ref={(el) => (trigger = el)}
          class="btn btn--sm"
          onClick={(e) => {
            e.preventDefault();
            show(true);
          }}
        >
          Open conversation
        </a>
        <button
          type="button"
          class="btn btn--sm btn--ghost session-detail-close"
          aria-label="Close session details"
          onClick={p.close}
        >
          <Icon name="x" />
        </button>
      </div>
      <div class="session-detail-content">
        <div class="session-summary-grid">
          <For
            each={[
              [
                "Messages",
                String(p.row.sort.Messages),
                users() + " user · " + (p.row.sort.Messages - users()) + " assistant",
              ],
              ["Tool calls", "0", "0 tools used"],
              ["Errors", String(p.row.sort.Errors), "0 tool results"],
              ["Duration", p.row.description, "—"],
            ]}
          >
            {([title, value, meta]) => (
              <div class="stat session-summary-card">
                <div class="session-summary-title">{title}</div>
                <div class="stat-value session-summary-value">{value}</div>
                <div class="session-summary-meta">{meta}</div>
              </div>
            )}
          </For>
        </div>
        <div class="usage-insights-grid usage-insights-grid--tight">
          <For
            each={[
              ["Top tools", "No tool calls yet."],
              ["Model mix", "No model data yet."],
            ]}
          >
            {([title, body]) => (
              <div class="usage-insight-card">
                <div class="usage-insight-title">{title}</div>
                <div class="muted">{body}</div>
              </div>
            )}
          </For>
        </div>
        <div class="session-detail-row">
          <div class="session-timeseries-compact">
            <div class="usage-empty-block">No timeline data yet.</div>
          </div>
        </div>
        <div class="context-details-panel">
          <div class="usage-empty-block">No context data yet.</div>
        </div>
      </div>
      <Show when={open()}>
        <Dialog title={p.row.label} onClose={() => show(false)} returnFocus={trigger}>
          <div class="chat">
            <Transcript
              direct
              label={p.row.label}
              messages={[
                { id: "question", mine: true, author: { name: "Riley" }, body: draft()[1] },
                { id: "answer", author: { name: "Molty", emoji: "🦞" }, body: draft()[2] },
              ]}
            />
          </div>
        </Dialog>
      </Show>
    </div>
  );
}
export function UsageEmpty(p: { loading: boolean; onRefresh: () => void }) {
  return (
    <section class="settings-group usage-panel usage-empty-state">
      <div class="usage-empty-state__title">No usage in this date range.</div>
      <div class="card-sub usage-empty-state__subtitle">
        Try a wider date range or another identity to explore more history.
      </div>
      <div class="usage-empty-state__actions">
        <button
          type="button"
          class="btn primary"
          style={{ position: "relative" }}
          aria-disabled={p.loading ? "true" : undefined}
          aria-busy={p.loading ? "true" : undefined}
          onClick={() => {
            if (!p.loading) p.onRefresh();
          }}
        >
          Refresh
          <Show when={p.loading}>
            <Icon
              name="refresh"
              class="usage-spin"
              style={{
                position: "absolute",
                "inset-inline-start": "calc(100% + 6px)",
                width: "14px",
                height: "14px",
              }}
            />
          </Show>
        </button>
      </div>
    </section>
  );
}
export type UsageFilters = {
  identity: string;
  query: string;
  Channel: string;
  Provider: string;
  Model: string;
  Tool: string;
};
export const initialFilters: UsageFilters = {
  identity: "All identities",
  query: "",
  Channel: "All",
  Provider: "All",
  Model: "All",
  Tool: "All",
};
export function IdentityFilter(p: { value: string; onChange: (value: string) => void }) {
  return (
    <label class="field">
      <span>Identity</span>
      <Menu
        id="usage-filter-creator"
        class="usage-creator-filter"
        triggerClass="usage-select usage-creator-trigger"
        panelClass="usage-value-picker"
        label="Filter by session creator"
        trigger={
          <>
            <span class="usage-creator-trigger__label">{p.value}</span>
            <Icon name="chevronDown" />
          </>
        }
        items={["All identities", "Riley", "Maya"].map((label) => ({
          id: label,
          label,
          type: "checkbox" as const,
          checked: p.value === label,
        }))}
        onSelect={(item) => p.onChange(item.id)}
      />
    </label>
  );
}
const options = {
  Channel: ["Web", "Chat"],
  Provider: ["Local", "Studio"],
  Model: ["Example A", "Example B"],
  Tool: ["Search", "Files"],
};
export function UsageFacets(p: {
  filters: UsageFilters;
  update: (values: Partial<UsageFilters>) => void;
}) {
  const [draft, edit] = createSignal(p.filters.query);
  const apply = () => p.update({ query: draft().trim() });
  const placeholder = "Filter sessions by name, ID, channel, provider, model or tool";
  return (
    <>
      <div class="usage-query-section">
        <div class="usage-query-bar">
          <input
            type="text"
            class="usage-query-input"
            placeholder={placeholder}
            aria-label={placeholder}
            value={draft()}
            onInput={(e) => edit(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.isComposing) apply();
            }}
          />
          <div class="usage-query-actions">
            <button
              type="button"
              class="btn btn--sm"
              disabled={!draft().trim() && !p.filters.query}
              onClick={apply}
            >
              <span class="btn__spinner usage-query-spinner--hidden" aria-hidden="true" />
              Filter
            </button>
          </div>
        </div>
      </div>
      <div class="usage-filter-sheet__facets">
        <For each={["Channel", "Provider", "Model", "Tool"] as const}>
          {(key) => (
            <Menu
              id={"usage-filter-" + key.toLowerCase()}
              label={key + " " + p.filters[key]}
              class="usage-filter-select"
              triggerClass="usage-filter-trigger"
              panelClass="usage-value-picker"
              trigger={
                <>
                  <span>{key}</span>
                  <span class="settings-count">{p.filters[key]}</span>
                </>
              }
              items={["All", ...options[key]].map((label) => ({
                label,
                id: label,
                type: "checkbox" as const,
                checked: p.filters[key] === label,
              }))}
              onSelect={(item) => p.update({ [key]: item.id })}
            />
          )}
        </For>
      </div>
    </>
  );
}
export function filteredRows(rows: UsageRow[], filters: UsageFilters) {
  return rows.filter((row, index) => {
    const sample = {
      Channel: index % 2,
      Provider: (index >> 1) % 2,
      Model: index % 2,
      Tool: (index >> 1) % 2,
    };
    if (
      filters.identity !== "All identities" &&
      filters.identity !== (index % 2 === 0 ? "Riley" : "Maya")
    )
      return false;
    const keys = ["Channel", "Provider", "Model", "Tool"] as const;
    const values = keys.map((key) => options[key][sample[key]]);
    if (keys.some((key, i) => filters[key] !== "All" && values[i] !== filters[key])) return false;
    return [row.label, row.id, ...values]
      .join(" ")
      .toLowerCase()
      .includes(filters.query.toLowerCase());
  });
}
