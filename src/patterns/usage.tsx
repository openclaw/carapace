import type { JSX } from "@solidjs/web";
import { Show, For, createSignal, createMemo } from "solid-js";
import { Icon } from "../components/solid/icon.tsx";
import { IconButton } from "../components/solid/icon-button.tsx";
import { SettingsSegmented, SettingsSection } from "../components/solid/settings-ui.tsx";
import { SettingsSelect } from "../components/solid/settings-select.tsx";
import { PhoneSheet, createPhoneSheetLayout } from "../components/solid/phone-sheet.tsx";
import { createMediaQuery } from "../lib/reactive/platform.ts";

export type RowData = {
  id: string;
  label: string;
  description: string;
  value: string;
  sort: Record<string, number>;
};
export function DataList(p: {
  rows: readonly RowData[];
  label: string;
  empty: string;
  pageSize?: number;
  total?: number;
  sortOptions: readonly string[];
  expanded?: string;
  details?: (row: RowData, close: () => void) => JSX.Element;
  onSelect?: (row?: RowData) => void;
}) {
  const [sort, setSort] = createSignal(p.sortOptions[0] ?? "");
  const [desc, descending] = createSignal(true);
  const [page, go] = createSignal(0);
  const [active, select] = createSignal(p.expanded);
  const [feedback, notify] = createSignal<{ id: string; message: string }>();
  const step = () => Math.max(1, p.pageSize ?? p.rows.length);
  const visiblePage = () => Math.min(page(), Math.max(0, Math.ceil(p.rows.length / step()) - 1));
  const offset = () => visiblePage() * step();
  const rows = createMemo(() =>
    p.rows
      .toSorted((a, b) => (desc() ? -1 : 1) * ((a.sort[sort()] ?? 0) - (b.sort[sort()] ?? 0)))
      .slice(offset(), offset() + step()),
  );
  const current = () => rows().find((row) => row.id === active());
  function choose(row?: RowData) {
    const next = row?.id === active() ? undefined : row;
    select(next?.id);
    p.onSelect?.(next);
  }
  function move(n: number) {
    go(n);
    choose();
  }
  async function copy(row: RowData) {
    try {
      await navigator.clipboard.writeText(row.id);
      notify({ id: row.id, message: "Copied" });
    } catch {
      notify({ id: row.id, message: "Copy failed" });
    }
    setTimeout(() => notify((x) => (x?.id === row.id ? undefined : x)), 1800);
  }
  return (
    <div class="usage-grid">
      <div class="usage-grid-column">
        <SettingsSection title={p.label}>
          <div class="usage-panel sessions-card">
            <div class="sessions-card-header">
              <div class="sessions-card-count">
                {rows().length} shown
                <Show when={(p.total ?? p.rows.length) !== rows().length}>
                  {" "}
                  · {(p.total ?? p.rows.length).toLocaleString("en-US")} total
                </Show>
              </div>
              <label class="sessions-sort">
                <span>Sort</span>
                <SettingsSelect
                  value={sort()}
                  options={p.sortOptions.map((s) => ({ label: s, value: s }))}
                  onChange={(e) => {
                    setSort(e.currentTarget.value);
                    move(0);
                  }}
                />
              </label>
              <button
                type="button"
                class="btn btn--sm"
                aria-label={desc() ? "Descending" : "Ascending"}
                onClick={() => {
                  descending(!desc());
                  move(0);
                }}
              >
                {desc() ? "↓" : "↑"}
              </button>
              <Show when={current()}>
                <button type="button" class="btn btn--sm" onClick={() => choose()}>
                  Clear selection
                </button>
              </Show>
            </div>
            <Show
              when={rows().length}
              fallback={
                <div class="usage-empty-block" role="status">
                  {p.empty}
                </div>
              }
            >
              <div class="session-bars">
                <For each={rows()} keyed={(r) => r.id}>
                  {(row) => (
                    <div
                      class={["session-bar-row", { selected: row().id === active() }]}
                      title={row().label}
                      onClick={(event) => {
                        if (!(event.target instanceof Element && event.target.closest("button")))
                          choose(row());
                      }}
                    >
                      <button
                        type="button"
                        class="session-bar-selection"
                        aria-label={row().label}
                        aria-pressed={row().id === active() ? "true" : "false"}
                        onClick={() => choose(row())}
                      >
                        <span class="session-bar-label">
                          <span class="session-bar-title">{row().label}</span>{" "}
                          <span class="session-bar-meta">{row().description}</span>{" "}
                        </span>
                      </button>
                      <div class="session-bar-actions">
                        <IconButton
                          size={28}
                          icon="copy"
                          label="Copy"
                          class="session-bar-copy"
                          onClick={() => void copy(row())}
                        />
                        <span
                          class="session-bar-copy-feedback"
                          hidden={feedback()?.id !== row().id}
                          role="status"
                        >
                          {feedback()?.id === row().id ? feedback()?.message : ""}
                        </span>
                        <div class="session-bar-value">{row().value}</div>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </Show>
            <Show when={p.rows.length > step()}>
              <div class="data-table-pagination">
                <div class="data-table-pagination__controls">
                  <button
                    type="button"
                    class="btn btn--sm"
                    disabled={offset() === 0}
                    onClick={() => move(visiblePage() - 1)}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    class="btn btn--sm"
                    disabled={offset() + step() >= p.rows.length}
                    onClick={() => move(visiblePage() + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </Show>
          </div>
        </SettingsSection>
      </div>
      <Show when={p.details && current()}>
        {(row) => (
          <aside class="usage-grid-column usage-session-detail-column" aria-label="Session details">
            {p.details?.(row(), () => choose())}
          </aside>
        )}
      </Show>
    </div>
  );
}

export function DateRange(p: {
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
  invalidLabel?: string;
  openFilters?: boolean;
  identity?: JSX.Element;
  facets?: JSX.Element;
  presets: readonly { label: string; start: string; end: string }[];
  scope?: JSX.Element;
  display?: JSX.Element;
  actions?: JSX.Element;
  filters?: JSX.Element;
}) {
  const phone = createPhoneSheetLayout();
  const invalid = () => !!p.end && !!p.start && p.start > p.end;
  const active = () =>
    p.presets.find((item) => item.start === p.start && item.end === p.end)?.label ?? "";
  const apply = (name: string) => {
    const item = p.presets.find((row) => row.label === name);
    if (item) p.onChange(item.start, item.end);
  };
  const segment = () => (
    <SettingsSegmented
      mode="buttons"
      class="usage-presets"
      ariaLabel="Reporting range"
      value={active()}
      onChange={apply}
      onReselect={apply}
      options={p.presets.map((item) => ({ label: item.label, value: item.label }))}
    />
  );
  const input = (start: boolean) => {
    const label = start ? "Start date" : "End date";
    return (
      <input
        class="usage-date-input"
        type="date"
        value={start ? p.start : p.end}
        title={label}
        aria-label={label}
        aria-invalid={invalid() && p.invalidLabel ? "true" : undefined}
        onChange={(e) => {
          if (start) p.onChange(e.currentTarget.value, p.end);
          else p.onChange(p.start, e.currentTarget.value);
        }}
      />
    );
  };
  const warning = () => (
    <Show when={invalid() && p.invalidLabel}>
      <div class="settings-row__desc" role="alert">
        {p.invalidLabel}
      </div>
    </Show>
  );
  return (
    <Show
      when={phone()}
      fallback={
        <>
          <div class="usage-toolbar">
            <div class="usage-controls">
              {segment()}
              <div class="usage-date-range">
                {input(true)}
                <span class="usage-separator">to</span>
                {input(false)}
              </div>
            </div>
            <div class="usage-view-options">
              {p.filters}
              {p.display}
              {p.actions}
            </div>
          </div>
          {warning()}
        </>
      }
    >
      <div class="usage-toolbar usage-toolbar--phone">
        {segment()}
        <div class="usage-toolbar__row">
          {p.scope}
          {p.display}
          <PhoneSheet
            label="Filters"
            id="usage-filter-sheet"
            ref={(handle) => {
              if (p.openFilters) requestAnimationFrame(() => handle.show());
            }}
            class="usage-filter-sheet"
            triggerTitle="Filters"
            triggerClass={["btn btn--sm usage-filter-sheet__trigger", { active: !active() }]}
            trigger={<Icon name="listFilter" />}
          >
            <div class="usage-filter-sheet__body">
              <div class="usage-filter-sheet__fields">
                <label class="field">
                  <span>Start date</span>
                  {input(true)}
                </label>
                <label class="field">
                  <span>End date</span>
                  {input(false)}
                </label>
                {p.identity}
              </div>
              {p.facets}
              {p.actions}
            </div>
          </PhoneSheet>
        </div>
      </div>
      {warning()}
    </Show>
  );
}

export type UsageDay = { label: string; short: string; value: number; description: string };
export function UsageBars(p: {
  label: string;
  range: string;
  values: readonly UsageDay[];
  max: number;
  format: (n: number) => string;
  color?: string;
  selected: readonly number[];
  onSelect: (idx: number, extend: boolean) => void;
}) {
  const narrow = createMediaQuery("(max-width: 360px)");
  const every = () => Math.max(1, Math.ceil(p.values.length / (narrow() ? 5 : 7)));
  const [hover, set] = createSignal<number>();
  const dim = (i: number) =>
    hover() !== undefined ? i !== hover() : p.selected.length > 0 && !p.selected.includes(i);
  const pos = (i: number) => {
    const share = (i + 0.5) / p.values.length;
    return {
      left: share * 100 + "%",
      transform: "translateX(" + (share < 0.15 ? "-10%" : share > 0.85 ? "-90%" : "-50%") + ")",
    };
  };
  return (
    <div class="daily-chart-compact">
      <div class="daily-chart-header">
        <div class="card-title">
          {p.label}
          <div class="card-sub daily-chart-range">{p.range}</div>
        </div>
      </div>
      <Show
        when={p.values.length}
        fallback={
          <div role="status" class="usage-empty-block">
            No data
          </div>
        }
      >
        <div class="daily-chart">
          <div class="daily-chart-scale" aria-hidden="true">
            <span>{p.format(p.max)}</span>
            <span>{p.format(p.max / 2)}</span>
            <span>{p.format(0)}</span>
          </div>
          <div class="daily-chart-plot" onPointerLeave={() => set(undefined)}>
            <div class="daily-chart-bars" style={{ "--daily-columns": String(p.values.length) }}>
              <For each={p.values} keyed={(d) => d.label}>
                {(day, i) => (
                  <button
                    type="button"
                    class={[
                      "daily-bar-wrapper",
                      { selected: p.selected.includes(i()), "daily-bar-wrapper--dim": dim(i()) },
                    ]}
                    aria-pressed={p.selected.includes(i()) ? "true" : "false"}
                    aria-label={day().description}
                    onPointerEnter={() => set(i())}
                    onFocus={() => set(i())}
                    onBlur={() => set(undefined)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        p.onSelect(i(), e.shiftKey);
                      }
                    }}
                    onClick={(e) => p.onSelect(i(), e.shiftKey)}
                  >
                    <span
                      class={["daily-bar", { "daily-bar--empty": !day().value }]}
                      style={{
                        height: (p.max > 0 ? ((day().value / p.max) * 100).toFixed(2) : "0") + "%",
                      }}
                    >
                      <Show when={day().value > 0}>
                        <span
                          class="cost-segment"
                          style={{
                            background: p.color ?? "var(--accent)",
                            "flex-grow": String(day().value),
                          }}
                        />
                      </Show>
                    </span>
                    <span
                      class={[
                        "daily-bar-label",
                        { "daily-bar-label--hidden": i() % every() !== 0 },
                      ]}
                    >
                      {i() % every() === 0 ? day().short : ""}
                    </span>
                  </button>
                )}
              </For>
            </div>
            <Show when={hover() !== undefined && p.values[hover() ?? 0]}>
              {(value) => (
                <div class="daily-chart-tip" role="status" style={pos(hover() ?? 0)}>
                  <strong>
                    {value().label} · {p.format(value().value)}
                  </strong>
                </div>
              )}
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
}
