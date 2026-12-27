import { For, createSignal, createMemo, onSettled, Show } from "solid-js";
import { Icon } from "../components/solid/icon.tsx";
import { Menu } from "../components/solid/menu.tsx";
import { Switch } from "../components/solid/switch.tsx";
const levels = ["trace", "debug", "info", "warn", "error", "fatal"] as const;
type LogLevel = (typeof levels)[number];
export type LogEntry = { time: string; level: LogLevel; subsystem: string; message: string };
export function LogViewer(p: {
  events: readonly LogEntry[];
  file?: string;
  initialLevels?: readonly LogLevel[];
}) {
  const [q, filter] = createSignal("");
  const [enabled, enable] = createSignal<readonly string[]>(p.initialLevels ?? levels);
  const [follow, track] = createSignal(true);
  const rows = createMemo(() =>
    p.events.filter(
      (r) =>
        enabled().includes(r.level) &&
        [r.level, r.message, r.subsystem, r.time]
          .join(" ")
          .toLowerCase()
          .includes(q().toLowerCase()),
    ),
  );
  const title = () =>
    enabled().length === levels.length ? "Filter" : enabled().join(", ") || "None";
  let stream!: HTMLDivElement;
  onSettled(() => {
    if (!follow() || !rows().length) return;
    const id = requestAnimationFrame(() => {
      stream.scrollTop = stream.scrollHeight;
    });
    return () => cancelAnimationFrame(id);
  });
  return (
    <div class="logs-layout">
      <div class="logs-toolbar">
        <div class="logs-toolbar__search">
          <span class="logs-toolbar__search-icon" aria-hidden="true">
            <Icon name="search" />
          </span>
          <input
            class="settings-input"
            type="search"
            value={q()}
            placeholder="Search logs"
            aria-label="Search logs"
            onInput={(e) => filter(e.currentTarget.value)}
          />
        </div>
        <Menu
          id="logs-levels"
          label={enabled().length === levels.length ? title() : "Filter: " + title()}
          triggerClass={[
            "btn logs-toolbar__button logs-toolbar__levels",
            { active: enabled().length !== levels.length },
          ]}
          triggerAttributes={{ title: title() }}
          trigger={
            <>
              <Icon name="listFilter" />
              <span class="logs-toolbar__levels-label">{title()}</span>
            </>
          }
          placement="bottom-end"
          items={levels.map((level) => ({
            id: level,
            label: level,
            labelClass: "mono",
            type: "checkbox" as const,
            checked: enabled().includes(level),
            closeOnSelect: false,
          }))}
          onSelect={(item) =>
            enable((current) =>
              current.includes(item.id)
                ? current.filter((x) => x !== item.id)
                : [...current, item.id],
            )
          }
        />
        <label class="logs-toolbar__follow">
          <span>Auto-follow</span>
          <Switch
            checked={follow()}
            ariaLabel="Auto-follow"
            onChange={(value) => {
              track(value);
            }}
          />
        </label>
      </div>
      <div class="settings-group logs-card">
        <div
          class="log-stream log-stream--windowed"
          role="region"
          aria-label="Logs"
          tabindex={0}
          ref={(el) => (stream = el)}
          onScroll={() => {
            track(stream.scrollTop + stream.clientHeight >= stream.scrollHeight - 1);
          }}
          onKeyDown={(e) => {
            if (e.key === "End") {
              stream.scrollTop = stream.scrollHeight;
              track(true);
            }
          }}
        >
          <div role="status">
            <Show when={!rows().length}>
              <div class="settings-empty">
                {p.events.length ? "No log entries match these filters." : "No log entries yet."}
              </div>
            </Show>
          </div>
          <div role="list">
            <For each={rows()}>
              {(row) => (
                <div class={["log-row", row.level]} role="listitem">
                  <div class="log-time">{row.time}</div>
                  <div class="log-level">{row.level}</div>
                  <div class="log-subsystem" title={row.subsystem}>
                    {row.subsystem}
                  </div>
                  <div class="log-message">{row.message}</div>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
      <Show when={p.file}>
        <div class="logs-footer">
          <span class="logs-footer__file">File: {p.file}</span>
        </div>
      </Show>
    </div>
  );
}
