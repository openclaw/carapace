import {
  UsageDetails,
  UsageEmpty,
  UsageFacets,
  IdentityFilter,
  initialFilters,
  filteredRows,
  type UsageFilters,
  type UsageRow,
} from "./usage-details.tsx";
import { createMemo, createSignal, For, Show } from "solid-js";
import {
  AgentPicker,
  Icon,
  Menu,
  RefreshButton,
  CapacityMeter,
  Tooltip,
  DataList,
  DateRange,
  UsageBars,
  createPhoneSheetLayout,
  iconButtonClass,
  type UsageDay,
} from "@openclaw/carapace";
import { roster } from "./roster.ts";
import { longTitle } from "./data.ts";
import type { Scenario } from "./scenario.ts";
const sample = [
  171068040, 168438935, 591457835, 659379698, 763346350, 900476507, 0, 377463640, 440671044,
  1693204852, 1924900060, 2157568011, 2384760654, 2600181677, 839358301, 891696070, 3118724493,
  3233016398, 3312028515, 3353571141, 3356492981, 996213919, 974166891, 3138059379, 2996247594, 0,
  2631195754, 2418072576, 657676376, 2388000000,
];
const lifetimeTokens = 586323828950;
const today = "2026-12-13";
const shift = (n: number) => new Date(Date.parse(today) + 86400000 * n).toISOString().slice(0, 10);
const date = (iso: string, short = false) =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    day: "numeric",
    month: short ? "short" : "long",
    year: short ? undefined : "numeric",
  }).format(new Date(iso));
const presets = Object.entries({ Today: 1, "7d": 7, "30d": 30, "90d": 90, "1y": 365, All: 0 }).map(
  ([label, count]) => ({ label, start: count ? shift(1 - count) : "1970-01-01", end: today }),
);
const format = (n: number) =>
  n >= 1e9
    ? (n / 1e9).toFixed(1) + "B"
    : n >= 1e6
      ? (n / 1e6).toFixed(1) + "M"
      : n >= 1000
        ? (n / 1000).toFixed(1) + "K"
        : String(n);
const usd = (tokens: number) => "$" + (tokens / 1e9).toFixed(2);
const fmt = (n: number) => n.toLocaleString("en-US");
const categories = [
  ["Output", "output", 10],
  ["Input", "input", 20],
  ["Cache write", "cache-write", 10],
  ["Cache read", "cache-read", 60],
] as const;
const days = sample.map((value, i) => ({ iso: shift(i - 29), value }));
const rows: [UsageRow, ...UsageRow[]] = [
  {
    id: "sample-marathon",
    label: "Release night marathon",
    description: "2d 11h",
    value: "4.0B",
    sort: { Cost: 4, Errors: 8, Messages: 305, Recent: 1, Tokens: 4e9 },
  },
  {
    id: "sample-daily",
    label: "Daily driver",
    description: "3h",
    value: "900.0M",
    sort: { Cost: 0.9, Errors: 12, Messages: 140, Recent: 3, Tokens: 9e8 },
  },
  {
    id: "sample-review",
    label: "Design review",
    description: "1h",
    value: "512.0M",
    sort: { Cost: 0.512, Errors: 3, Messages: 74, Recent: 2, Tokens: 512e6 },
  },
  {
    id: "sample-questions",
    label: "Questions",
    description: "30m",
    value: "123.0M",
    sort: { Cost: 0.123, Errors: 0, Messages: 12, Recent: 4, Tokens: 123e6 },
  },
];
export function PageComposition(p: { s: Scenario }) {
  const { id, state } = p.s;
  const composition = id === 47;
  const empty = id === 25 || id === 27 ? state === 1 : composition && state === 2;
  const [start, begin] = createSignal(shift(-29));
  const [end, finish] = createSignal(
    id === 26 ? (state === 1 ? shift(-31) : state === 2 ? "" : today) : today,
  );
  const [model, setModel] = createSignal("main");
  const [metric, setMetric] = createSignal("tokens");
  const [selected, select] = createSignal<number[]>([]);
  const [busy, load] = createSignal(false);
  const [where, setWhere] = createSignal(initialFilters);
  const updateFilters = (next: Partial<UsageFilters>) => setWhere((prev) => ({ ...prev, ...next }));
  const filtered = () =>
    Object.keys(initialFilters).some(
      (key) => Reflect.get(initialFilters, key) !== Reflect.get(where(), key),
    );
  let anchor = 0;
  const cost = () => metric() === "cost";
  const display = () => (cost() ? usd : format);
  const visible = createMemo(() =>
    empty ? [] : days.filter((x) => x.iso >= start() && x.iso <= end() && start() && end()),
  );
  const dayTokens = (x: (typeof days)[number]) =>
    model() === "main" ? x.value : Math.round(x.value / 2);
  const data = createMemo(() =>
    visible().map((x): UsageDay => {
      const value = dayTokens(x);
      return {
        value,
        label: date(x.iso),
        short: date(x.iso, true),
        description: date(x.iso) + ": " + format(value) + " tokens, " + usd(value),
      };
    }),
  );
  const total = () =>
    data().reduce((n, d, i) => n + (!selected().length || selected().includes(i) ? d.value : 0), 0);
  const inRange = () => Math.round((total() / lifetimeTokens) * 48212);
  const totalSessions = () =>
    (composition && state === 1) || (id === 25 && state === 2) || filtered()
      ? sampleRows().length
      : inRange();
  const interval = () =>
    id === 27 && state === 1
      ? "–"
      : start() && end() && start() <= end()
        ? date(start()) + " – " + date(end())
        : "";
  function pick(i: number, extend: boolean) {
    if (extend && selected().length)
      select(Array.from({ length: Math.abs(i - anchor) + 1 }, (_, j) => Math.min(i, anchor) + j));
    else {
      anchor = i;
      select(selected().length === 1 && selected()[0] === i ? [] : [i]);
    }
  }
  const sampleRows = () => {
    if (empty || !visible().length) return [];
    const all =
      (id === 25 && state === 2) || (composition && state === 1) ? rows : rows.slice(0, 2);
    return filteredRows(all, where()).map((x, i) => ({
      ...x,
      description:
        (id === 25 && state === 2) || (composition && state === 1)
          ? x.sort.Messages + " msgs · " + x.sort.Errors + " errors · " + x.description
          : x.description,
      label: i === 0 && p.s.long ? longTitle : x.label,
      value: display()(x.sort.Tokens),
    }));
  };
  function download(daily: boolean) {
    const content = daily
      ? ["date,tokens", ...visible().map((x) => x.iso + "," + dayTokens(x))]
      : ["session,tokens", ...sampleRows().map((x) => x.id + "," + x.sort.Tokens)];
    const a = document.createElement("a");
    a.download = daily ? "daily.csv" : "sessions.csv";
    a.href = URL.createObjectURL(new Blob([content.join("\n")], { type: "text/csv" }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 200);
  }
  const phone = createPhoneSheetLayout();
  const displayMenu = () => (
    <Menu
      id="usage-display"
      label="Display"
      class="usage-display-menu"
      panelClass="usage-display-menu__panel"
      trigger={<Icon name="slidersHorizontal" />}
      placement="bottom-end"
      triggerClass={[
        phone() ? "btn btn--sm usage-filter-sheet__trigger" : iconButtonClass(),
        "usage-display-menu__trigger",
      ]}
      items={["Tokens", "Cost"].map((label) => ({
        id: label.toLowerCase(),
        label,
        type: "checkbox" as const,
        checked: label.toLowerCase() === metric(),
      }))}
      onSelect={(item) => setMetric(item.id)}
    />
  );
  const filterMenu = () => (
    <Menu
      id="usage-filter"
      label="Filters"
      class="usage-filter-menu"
      panelClass="usage-filter-menu__panel"
      triggerClass={[iconButtonClass(), "usage-filter-menu__trigger"]}
      trigger={<Icon name="listFilter" />}
      placement="bottom-end"
      items={roster.slice(1).map((agent) => ({
        id: agent.value,
        label: agent.label,
        type: "checkbox" as const,
        checked: agent.value === model(),
      }))}
      onSelect={(item) => setModel(item.id)}
    />
  );
  const reload = () => {
    load(true);
    setTimeout(() => {
      select([]);
      load(false);
    }, 430);
  };
  const trend = () => (
    <div class="settings-group usage-panel usage-left-card usage-trend-section">
      <UsageBars
        label={cost() ? "Daily cost" : "Daily token usage"}
        range={interval()}
        values={data()}
        max={5e9}
        format={display()}
        selected={selected()}
        onSelect={pick}
        color="var(--muted-strong)"
      />
      <Show when={data().length}>
        <div class="cost-breakdown cost-breakdown-compact">
          <div class="cost-breakdown-header">{cost() ? "Cost by type" : "Tokens by type"}</div>
          <div class="cost-breakdown-bar">
            <For each={categories}>
              {(item) => (
                <div
                  class={"cost-segment usage-token-" + item[1]}
                  title={item[0] + ": " + display()((total() * item[2]) / 100)}
                  style={{ width: item[2] + "%" }}
                />
              )}
            </For>
          </div>
          <div class="cost-breakdown-legend">
            <For each={categories}>
              {(item) => (
                <span class="legend-item">
                  <span class={"legend-dot usage-token-" + item[1]} />
                  {item[0]} {display()((total() * item[2]) / 100)}
                </span>
              )}
            </For>
          </div>
          <div class="cost-breakdown-total">Total: {display()(total())}</div>
        </div>
      </Show>
      <Show when={id === 27 && state === 2}>
        <CapacityMeter
          mode="discrete"
          used={9}
          total={10}
          label="Context usage: 9 of 10"
          tone="warn"
        />
      </Show>
    </div>
  );
  return (
    <div class="usage-page">
      <Show when={id === 26 || composition}>
        <div class="usage-header-section">
          <div class="usage-header">
            <DateRange
              start={start()}
              end={end()}
              openFilters={id === 26 && state > 0}
              identity={
                <IdentityFilter
                  value={where().identity}
                  onChange={(identity) => updateFilters({ identity })}
                />
              }
              facets={<UsageFacets filters={where()} update={updateFilters} />}
              presets={presets}
              onChange={(a, b) => {
                begin(a);
                finish(b);
                select([]);
              }}
              display={displayMenu()}
              filters={filterMenu()}
              actions={<RefreshButton label="Refresh" busy={busy()} onClick={reload} />}
              scope={
                <div class="agent-scope-control">
                  <AgentPicker
                    agents={roster}
                    value={model()}
                    label="Agent"
                    menuLabel="Agent"
                    onChange={(value) => setModel(value ?? "main")}
                  />
                </div>
              }
            />
            <div class="usage-summary-strip">
              <div class="usage-metric-badge">
                <strong>{format(total())}</strong> <small>Tokens</small>
              </div>
              <div class="usage-metric-badge">
                <strong>{usd(total())}</strong> <small>Cost</small>
              </div>
              <div class="usage-metric-badge">
                <strong>{fmt(totalSessions())}</strong> <small>Sessions</small>
              </div>
              <Show when={!phone()}>
                <div class="usage-summary-strip__actions">
                  <span class="usage-summary-strip__status">
                    <Tooltip class="usage-partial-notice usage-partial-notice--off">
                      <button
                        type="button"
                        class="usage-partial-notice__chip"
                        tabindex={-1}
                        disabled
                      >
                        Partial results
                      </button>
                    </Tooltip>
                  </span>
                  <Menu
                    id="usage-export"
                    label="Export"
                    class="usage-export-menu"
                    triggerClass="btn btn--sm"
                    trigger="Export ▾"
                    placement="bottom-end"
                    items={[
                      { id: "sessions", label: "Sessions CSV" },
                      { id: "daily", label: "Daily CSV" },
                    ]}
                    onSelect={(item) => download(item.id === "daily")}
                  />
                </div>
              </Show>
            </div>
            <Show when={phone() && totalSessions() !== inRange()}>
              <div class="usage-query-section">
                <span class="usage-query-hint usage-query-count">
                  {fmt(inRange())} sessions in range
                </span>
              </div>
            </Show>
          </div>
        </div>
      </Show>
      <Show when={composition && empty}>
        <UsageEmpty loading={busy()} onRefresh={reload} />
      </Show>
      <Show when={id === 27 || (composition && !empty) || (id === 26 && state === 0)}>
        {trend()}
      </Show>
      <Show when={id === 25 || (composition && !empty)}>
        <DataList
          label="Sessions"
          rows={sampleRows()}
          empty="No sessions in this range."
          total={Math.max(totalSessions(), sampleRows().length)}
          sortOptions={["Cost", "Errors", "Messages", "Recent", "Tokens"]}
          pageSize={2}
          expanded={id === 25 && state === 2 ? rows[0]?.id : undefined}
          details={(row, close) => (
            <UsageDetails row={rows.find((x) => x.id === row.id) ?? rows[0]} close={close} />
          )}
        />
      </Show>
    </div>
  );
}
