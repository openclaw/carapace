import { AutomationEmpty } from "./automation.tsx";
import {
  AgentIdentityExamples,
  MessagesGroup,
  PushStatus,
  DisplayName,
  FontPicker,
  ConnectionField,
  NotificationHeading,
} from "./settings-examples.tsx";
import { SessionScene } from "./sessions.tsx";
import { For, Show, createMemo, createSignal, createEffect, onSettled } from "solid-js";
import {
  applyTheme,
  applyAccent,
  Badge,
  Button,
  Checkbox,
  Group,
  Icon,
  IconButton,
  InlineAlert,
  ThemeGrid,
  CopyButton,
  RefreshButton,
  PanelLoadingSkeleton,
  PanelEmptyState,
  Picker,
  Progress,
  Radio,
  SessionSearch,
  SearchField,
  SettingsGroup,
  SettingsRow,
  SettingsSection,
  SettingsSegmented,
  SettingsStatus,
  SettingsToggleRow,
  SettingsLoadingSkeleton,
  Tabs,
  type IconName,
} from "@openclaw/carapace";
import { MemoryRows, ProfileRows } from "./plugin-rows.tsx";
import { iconData } from "../src/components/icon-data.ts";
import { type Scenario } from "./scenario.ts";
import { longTitle, longText } from "./data.ts";
import tokens from "@openclaw/carapace/tokens";
const mark = "./webui/favicon.svg";
function swatches() {
  return [
    ["Surface", "--bg"],
    ["Card", "--card"],
    ["Hover", "--bg-hover"],
    ["Border", "--border"],
    ["Text", "--text"],
    ["Secondary", "--muted"],
    ["Accent", "--accent"],
    ["Primary", "--primary"],
    ["Success", "--ok"],
    ["Warning", "--warn"],
    ["Error", "--danger"],
    ["Elevated", "--bg-elevated"],
  ];
}
export function Foundations(p: { s: Scenario }) {
  const [palette, choosePalette] = createSignal(p.s.palette);
  const [mode, setMode] = createSignal<"light" | "dark" | "system">("system");
  const [open, expand] = createSignal(p.s.state === 4);
  const [custom, setCustom] = createSignal("");
  const [value, setValue] = createSignal("violet-demo");
  const [error, setError] = createSignal(false);
  let input: HTMLInputElement | undefined;
  function importSample() {
    const requested = value().trim();
    const allowed = requested === "violet-demo" || requested === "forest-demo";
    setError(!allowed);
    if (allowed) setCustom(requested);
    else input?.select();
  }
  const [term, setTerm] = createSignal("");
  const [played, play] = createSignal(false);
  const [actual, setActual] = createSignal<Record<string, string>>({});
  createEffect(
    () => ({ theme: palette(), mode: mode(), custom: custom() }),
    (target) => {
      applyTheme(
        document.documentElement,
        target.theme,
        target.mode === "system" ? p.s.mode : target.mode,
      );
      if (target.custom)
        applyAccent(
          document.documentElement,
          target.custom === "violet-demo" ? "#6950ba" : "#207554",
        );
      const css = getComputedStyle(document.documentElement);
      setActual(
        Object.fromEntries(tokens.map((t) => [t.name, css.getPropertyValue(t.name).trim()])),
      );
    },
  );
  const list = createMemo(() =>
    tokens.filter((t) => t.name.includes(term().toLowerCase()) && actual()[t.name]),
  );
  if (p.s.state === 1)
    return (
      <div class="cp-stack font-samples">
        <h1 class="page-title">Appearance</h1>
        <div class="page-subtitle">Choose how OpenClaw looks in this browser.</div>
        <h2 class="settings-section__heading">Language and text</h2>
        <SettingsGroup>
          <SettingsRow
            title="Interface font"
            description="Stored in this browser only."
            control={<code>--font-body</code>}
          />
          <SettingsRow title="Terminal font" control={<code>JetBrains Mono</code>} />
        </SettingsGroup>
      </div>
    );
  if (p.s.state === 2)
    return (
      <div class="cp-stack">
        <div class="sg-radii">
          <For each={["sm", "md", "lg", "xl", "full"]}>
            {(r) => (
              <div>
                <i style={{ "border-radius": "var(--radius-" + r + ")" }} />
                <code>{r}</code>
              </div>
            )}
          </For>
        </div>
        <For each={[1, 2, 3, 4, 5, 6, 7, 8].filter((x) => !!actual()["--space-" + x])}>
          {(n) => (
            <div class="sg-scale">
              <code>--space-{n}</code>
              <i style={{ width: "var(--space-" + n + ")" }} />
              <small>{actual()["--space-" + n]}</small>
            </div>
          )}
        </For>
      </div>
    );
  if (p.s.state === 3)
    return (
      <div class="cp-stack">
        <Button onClick={() => play(!played())}>Run transition</Button>
        <For each={["fast", "normal", "slow"].filter((k) => actual()["--duration-" + k])}>
          {(k) => (
            <div class="sg-motion">
              <div>
                <code>--duration-{k}</code>
                <small>{actual()["--duration-" + k]}</small>
              </div>
              <i
                data-active={played() ? "true" : "false"}
                style={{ "transition-duration": "var(--duration-" + k + ")" }}
              />
            </div>
          )}
        </For>
      </div>
    );
  return (
    <div class="cp-stack">
      <SettingsSection
        title="Theme"
        description="Choosing a different theme resets its fonts and accent colors."
      >
        <SettingsRow
          stackedOnNarrow
          title="Color mode"
          setting="local.themeMode"
          control={
            <SettingsSegmented
              options={modes}
              ariaLabel="Color mode"
              value={mode()}
              onChange={(v) => {
                setMode(v);
              }}
            />
          }
        />
        <ThemeGrid
          label="Theme"
          value={palette()}
          onSelect={(next) => {
            setCustom("");
            choosePalette(next);
            expand(false);
            setError(false);
          }}
          custom={{
            label: custom() || "Import",
            selected: !!custom(),
            onClick: () => {
              expand(true);
              onSettled(() => {
                input?.focus();
                input?.select();
              });
            },
          }}
        />
        <Show when={open()}>
          <div class="settings-row settings-row--stacked">
            <form
              class="settings-theme-import"
              onSubmit={(event) => {
                event.preventDefault();
                importSample();
              }}
            >
              <div class="settings-theme-import__head">
                <div class="settings-row__text">
                  <span class="settings-row__title">Import a sample theme</span>
                  <span class="settings-row__desc">
                    Enter a sample theme ID to preview its accent in this tab. Use violet-demo for
                    violet or forest-demo for green. The theme browser opens tweakcn.com in a new
                    tab. This offline example uses local colors only.
                  </span>
                </div>
                <a
                  class="btn btn--sm settings-theme-import__external"
                  href="https://tweakcn.com/editor/theme"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Browse tweakcn themes <Icon name="externalLink" />
                </a>
              </div>
              <div class="settings-theme-import__field">
                <input
                  class="settings-input settings-theme-import__input"
                  ref={(el) => (input = el)}
                  aria-label="Theme ID"
                  aria-invalid={error() ? "true" : undefined}
                  aria-describedby={error() ? "theme-error" : undefined}
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  value={value()}
                  onInput={(e) => {
                    setError(false);
                    setValue(e.currentTarget.value);
                  }}
                />
                <Button type="submit" kind="primary" size="sm" disabled={!value().trim()}>
                  Import theme
                </Button>
              </div>
              <Show when={custom()}>
                <div class="settings-theme-import__meta">
                  <span role="status" class="settings-row__desc settings-theme-import__meta-value">
                    Loaded · {custom()}
                  </span>
                  <Button
                    size="sm"
                    kind="danger"
                    onClick={() => {
                      setCustom("");
                      setError(false);
                      input?.focus();
                    }}
                  >
                    Clear theme
                  </Button>
                </div>
              </Show>
              <Show when={error()}>
                <div
                  id="theme-error"
                  role="alert"
                  class="settings-theme-import__message settings-theme-import__message--error"
                >
                  Use violet-demo or forest-demo for this offline example.
                </div>
              </Show>
            </form>
          </div>
        </Show>
      </SettingsSection>
      <div class="sg-swatches">
        <For each={swatches()}>
          {([label, css]) => (
            <div>
              <i style={{ background: "var(" + css + ")" }} />
              <span>{label}</span>
              <code>{css}</code>
            </div>
          )}
        </For>
      </div>
      <details class="sg-tokens">
        <summary>{Object.keys(actual()).length} tokens de tema</summary>
        <SearchField value={term()} onInput={setTerm} placeholder="Buscar token" />
        <For each={list()} fallback={<p>Nenhum token encontrado.</p>}>
          {(t) => (
            <div>
              <code>{t.name}</code>
              <code>{actual()[t.name]}</code>
            </div>
          )}
        </For>
      </details>
    </div>
  );
}
export function IconsDemo(p: { s: Scenario }) {
  const [text, change] = createSignal("");
  const [chosen, select] = createSignal<IconName>("search");
  const icons = Object.keys(iconData).filter((name): name is IconName =>
    Object.hasOwn(iconData, name),
  );
  const filtered = () => icons.filter((name) => name.toLowerCase().includes(text().toLowerCase()));
  if (p.s.state === 1)
    return (
      <div class="topbar-brand" style={{ display: "flex" }} aria-label="OpenClaw">
        <img class="topbar-brand__logo" src={mark} alt="" aria-hidden="true" />
        <span class="topbar-brand__title">OpenClaw</span>
      </div>
    );
  return (
    <div class="cp-stack">
      <div class="sessions-hub">
        <SessionSearch label="Buscar ícone" value={text()} onInput={change} />
      </div>
      <div class="sg-iconpreview">
        <Icon name={chosen()} />
        <code>{chosen()}</code>
        <small>
          {filtered().length} / {icons.length}
        </small>
      </div>
      <div class="sg-icons">
        <For each={filtered()} fallback={<p>Nenhum ícone encontrado.</p>}>
          {(n) => (
            <button
              type="button"
              title={n}
              aria-label={n}
              aria-pressed={chosen() === n ? "true" : "false"}
              onClick={() => select(n)}
            >
              <Icon name={n} />
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
const modes = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;
const languages = [
  "English",
  "Español",
  "Français",
  "Italiano",
  "Português (Brasil)",
  "Deutsch",
  "Nederlands",
  "Polski",
  "日本語",
].map((label) => ({ value: label, label }));
export function RowDemo(p: { s: Scenario }) {
  const [selected, setSelected] = createSignal("system");
  const [language, setLanguage] = createSignal("English");
  const [progress, toggle] = createSignal(true);
  const [confirm, setConfirm] = createSignal(false);
  const disabled = () => p.s.state === 4;
  const busy = () => p.s.state === 3;
  function setMode(value: string) {
    setSelected(value);
    const mode = value === "light" ? "light" : value === "dark" ? "dark" : p.s.mode;
    applyTheme(document.documentElement, p.s.palette, mode);
  }
  const rowProps = () => ({
    stackedOnNarrow: true,
    stacked: p.s.state === 1,
    nested: p.s.state === 2,
    controlPending: busy(),
  });
  return (
    <section class="cp-stack">
      <SettingsGroup>
        <SettingsRow
          {...rowProps()}
          setting="local.themeMode"
          title="Color mode"
          description={p.s.long ? longText : undefined}
          control={
            <SettingsSegmented
              ariaLabel="Color mode"
              options={modes}
              value={selected()}
              disabled={disabled()}
              onChange={setMode}
            />
          }
        />
        <SettingsRow
          {...rowProps()}
          setting="local.language"
          title="Language"
          control={
            <Picker
              label="Language"
              options={languages}
              value={language()}
              disabled={disabled()}
              searchable="always"
              onChange={setLanguage}
            />
          }
        />
        <SettingsToggleRow
          title="Show task progress cards"
          description="Show task progress in chat Details and embedded composers."
          checked={progress()}
          onChange={(v) => {
            toggle(v);
          }}
          disabled={disabled()}
          pending={busy()}
        />
        <SettingsToggleRow
          title="Confirm before deleting sessions"
          description={p.s.long ? longText : undefined}
          checked={confirm()}
          onChange={(v) => {
            setConfirm(v);
          }}
          disabled={disabled()}
          pending={busy()}
        />
      </SettingsGroup>
      <Show when={disabled()}>
        <small role="status">You can view these preferences. Editing requires permission.</small>
      </Show>
    </section>
  );
}
export function FormScene(p: { s: Scenario }) {
  const s = p.s,
    v = s.state;
  const [checked, toggle] = createSignal(s.id !== 10);
  const [choice, choose] = createSignal("default");
  const [message, notify] = createSignal("");
  const [draft, openDraft] = createSignal(false);
  const [filters, showFilters] = createSignal(false);
  const [busy, wait] = createSignal(false);
  const [tab, setTab] = createSignal("Sessions");
  const [blocked, setBlocked] = createSignal(v === 1);
  const notice = () => (
    <Show when={message()}>
      <small role="status">{message()}</small>
    </Show>
  );
  const result = (msg: string) => {
    notify(msg);
  };
  const title = () => (s.long ? longTitle : "Interface language");
  switch (s.id) {
    case 1:
      return <Foundations s={s} />;
    case 2:
      return (
        <Show when={!draft()} fallback={<AutomationEmpty edit />}>
          <div class="cp-stack">
            <div class="cp-actions">
              <Button
                kind="primary"
                disabled={v === 2}
                busy={v === 1 || busy()}
                icon="plus"
                size="sm"
                onClick={() => {
                  wait(true);
                  window.setTimeout(() => {
                    wait(false);
                    openDraft(true);
                  }, 600);
                }}
              >
                New automation
              </Button>
              <Button disabled={v !== 0} onClick={() => result("Changes canceled.")}>
                Cancel
              </Button>
              <Button
                kind="ghost"
                disabled={v !== 0}
                aria-expanded={filters() ? "true" : "false"}
                onClick={() => showFilters(!filters())}
              >
                Filters
              </Button>
              <Button kind="danger" disabled={v !== 0} onClick={() => result("Action · Remove")}>
                Remove
              </Button>
            </div>
            <Show when={filters()}>
              <SettingsGroup>
                <SettingsToggleRow
                  title="Show unread only"
                  checked={checked()}
                  onChange={(on) => {
                    toggle(on);
                  }}
                />
              </SettingsGroup>
            </Show>
            <div class="cp-actions">
              <For each={["md", "sm", "xs"] as const}>
                {(size) => (
                  <Button
                    disabled={v !== 0}
                    size={size}
                    icon="download"
                    onClick={() => result("Action · Export · " + size)}
                  >
                    Export
                  </Button>
                )}
              </For>
            </div>
            {notice()}
          </div>
        </Show>
      );
    case 3:
      return (
        <div class="cp-stack">
          <div class="cp-line">
            <IconButton
              label="Pin session"
              icon="pin"
              size={28}
              glyph="row"
              disabled={v === 2}
              pressed={blocked()}
              onClick={() => setBlocked(!blocked())}
            />
            <IconButton
              label="Search"
              icon="search"
              disabled={v === 2}
              onClick={() => result("Search")}
            />
            <IconButton
              label="New session"
              icon="messageSquarePlus"
              size={36}
              disabled={v === 2}
              onClick={() => result("New session")}
            />
            <div class="settings-section">
              <div class="settings-section__actions">
                <RefreshButton
                  class="channels-refresh"
                  label="Refresh"
                  busy={busy()}
                  disabled={v === 2}
                  onClick={() => {
                    wait(true);
                    setTimeout(() => {
                      wait(false);
                      result("Preview refreshed");
                    }, 420);
                  }}
                />
              </div>
            </div>
            <Show when={v !== 2}>
              <CopyButton text="OpenClaw" idleLabel="Copy name" />
            </Show>
          </div>
          <small role="status">{message() || (blocked() ? "Pinned" : "Not pinned")}</small>
        </div>
      );
    case 4:
      return <IconsDemo s={s} />;
    case 5:
      return <AgentIdentityExamples s={s} />;
    case 6:
      if (v === 0) return <PushStatus />;
      if (v === 2)
        return (
          <div class="chip-row">
            <Badge tone="ok">Connected</Badge>
            <Badge tone="warn">Pending</Badge>
            <Badge>Offline</Badge>
          </div>
        );
      return (
        <div class="chip-row">
          <For each={["ok", "warn", "danger", "muted", "accent"] as const}>
            {(tone, i) => (
              <SettingsStatus
                label={["Connected", "Pending", "Failed", "Offline", "Running"][i()]}
                dot={false}
                kind={tone}
              />
            )}
          </For>
        </div>
      );
    case 7:
      if (v === 0) return <MessagesGroup s={s} />;
      return v === 1 ? (
        <Group
          title="Sessions"
          description="Keep the current session in view."
          action={
            <Button size="sm" onClick={() => toggle(!checked())}>
              {checked() ? "Unpin" : "Pin"}
            </Button>
          }
        >
          <SettingsStatus
            kind={checked() ? "ok" : "muted"}
            label={checked() ? "Pinned" : "Not pinned"}
          />
        </Group>
      ) : (
        <SettingsSection
          title="Preferences"
          description="Choose how OpenClaw looks."
          notice={
            v === 2 ? (
              <InlineAlert tone="warning">Changes apply to this browser only.</InlineAlert>
            ) : undefined
          }
        >
          <SettingsRow title={title()} control={<Badge>English</Badge>} />
          <SettingsToggleRow
            title="Show live agent activity"
            checked={checked()}
            onChange={(n) => {
              toggle(n);
            }}
          />
        </SettingsSection>
      );
    case 8:
      return <NotificationHeading s={s} />;
    case 9:
      if (v === 5) return <MemoryRows long={s.long} />;
      if (v === 6) return <ProfileRows long={s.long} />;
      return <RowDemo s={s} />;
    case 10:
      return (
        <SettingsGroup>
          <SettingsToggleRow
            setting="activity"
            title="Decision assistance"
            description={
              s.long
                ? longText
                : "Enable experimental assistance from your configured Decision model."
            }
            checked={checked()}
            disabled={v === 2}
            saving={v === 1}
            onChange={(n) => {
              toggle(n);
            }}
          />
          <SettingsRow
            title="Allow notifications"
            control={
              <Checkbox
                aria-label="Allow notifications"
                disabled={v === 1 || v === 2}
                checked={blocked()}
                onChange={(e) => setBlocked(e.currentTarget.checked)}
              />
            }
          />
          <Show when={v === 3}>
            <SettingsRow
              title="Delivery"
              control={
                <div class="cp-actions">
                  <Radio
                    name="delivery"
                    checked={choice() === "default"}
                    onChange={() => choose("default")}
                  >
                    Instant
                  </Radio>
                  <Radio
                    name="delivery"
                    checked={choice() === "daily"}
                    onChange={() => choose("daily")}
                  >
                    Daily
                  </Radio>
                </div>
              }
            />
          </Show>
        </SettingsGroup>
      );
    case 11:
      return <DisplayName s={s} />;
    case 12:
      return <ConnectionField s={s} />;
    case 13:
      return <FontPicker s={s} />;
    case 14:
      return <SessionScene s={s} />;
    case 15: {
      if (v === 0) return <SessionScene s={s} />;
      const options = ["Sessions", "Projects", "Worktrees"].map((label) => ({
        label,
        value: label,
        disabled: v === 2 && label === "Projects",
        className: "hub-tab",
      }));
      return (
        <div class="cp-stack">
          {v === 1 ? (
            <SettingsSegmented ariaLabel="View" options={options} value={tab()} onChange={setTab} />
          ) : (
            <Tabs
              ariaLabel="Workspace"
              class="hub-tabs"
              items={options}
              active={tab()}
              activation="manual"
              onSelect={(value) => {
                setTab(value);
              }}
            />
          )}
          <div role="tabpanel" aria-label={tab()}>
            {tab() === "Sessions"
              ? "Recent conversations"
              : tab() === "Projects"
                ? "Project directory"
                : "Working branches"}
          </div>
        </div>
      );
    }
    case 16:
      return v === 0 ? (
        <SettingsLoadingSkeleton label="Loading preferences" rows={4} />
      ) : v === 1 ? (
        <PanelLoadingSkeleton variant="files" label="Loading files" />
      ) : (
        <div class="cp-stack">
          <Show
            when={!blocked()}
            fallback={<Button onClick={() => setBlocked(false)}>Resume watching</Button>}
          >
            <SettingsGroup>
              <SettingsRow
                info
                role="status"
                title={checked() ? "Preparing files" : "Files ready"}
                description={
                  <>
                    <Progress value={checked() ? 65 : 100} label="Download progress for files" />
                    <span>{checked() ? "65 B of 100 B (65%)" : "100 B of 100 B (100%)"}</span>
                  </>
                }
                control={
                  <Button size="sm" onClick={() => setBlocked(true)}>
                    Stop watching
                  </Button>
                }
              />
            </SettingsGroup>
            <Button onClick={() => toggle(!checked())}>{checked() ? "Complete" : "Reset"}</Button>
          </Show>
        </div>
      );
    case 17:
      if (v === 0) return <AutomationEmpty />;
      return (
        <Show when={!message()} fallback={notice()}>
          <div class="sg-empty">
            <PanelEmptyState
              icon={<Icon name={v === 1 ? "search" : "messageSquare"} />}
              heading={v === 1 ? "No results" : "No sessions yet"}
              description={v === 1 ? "Try another search." : "Sessions will appear here."}
              action={
                v !== 2 ? (
                  <Button
                    icon={v === 1 ? "x" : "plus"}
                    onClick={() =>
                      result(v === 1 ? "Filters cleared" : "New session created in this preview.")
                    }
                  >
                    {v === 1 ? "Clear filters" : "New session"}
                  </Button>
                ) : undefined
              }
            />
          </div>
        </Show>
      );
    case 18:
      return (
        <Show
          when={checked()}
          fallback={<Button onClick={() => toggle(true)}>Show message</Button>}
        >
          <InlineAlert
            tone={
              message()
                ? "success"
                : ((["danger", "warning", "info", "success"] as const)[v] ?? "info")
            }
            title={
              message() ||
              [
                "Unable to load skills",
                "Connection interrupted",
                "Changes apply next time",
                "Changes saved",
              ][v]
            }
            onDismiss={() => toggle(false)}
            action={
              !message() && v === 0 ? (
                <Button
                  busy={busy()}
                  size="sm"
                  onClick={() => {
                    wait(true);
                    setTimeout(() => {
                      notify("Skills loaded");
                      wait(false);
                    }, 450);
                  }}
                >
                  Retry
                </Button>
              ) : undefined
            }
          >
            {message()
              ? "The list is up to date."
              : s.long
                ? longText
                : [
                    "Your settings are still available.",
                    "Trying to reconnect…",
                    "You can keep working.",
                    "Your preferences are up to date.",
                  ][v]}
          </InlineAlert>
        </Show>
      );
  }
  return null;
}
