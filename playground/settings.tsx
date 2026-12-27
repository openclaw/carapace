import { For, Show, createSignal } from "solid-js";
import {
  CatalogList,
  ChannelAccount,
  SettingsToggleRow,
  SettingsStatus,
  SettingsSection,
  Dialog,
  InlineAlert,
  Button,
  LogViewer,
  RefreshButton,
  SettingsLoadingSkeleton,
  type CatalogItem,
  type ChannelItem,
} from "@openclaw/carapace";
import { createLabSettings, LabControls } from "./screens/labs.tsx";
import { channels, plugins, logs } from "./settings-samples.ts";
import { longText } from "./data.ts";
import type { Scenario } from "./scenario.ts";
export function PluginExample(p: { s: Scenario }) {
  const state = p.s.state;
  const [error, fail] = createSignal(state === 3);
  const [busy, load] = createSignal(false);
  const [key, open] = createSignal("");
  const [items, setItems] = createSignal<CatalogItem[]>(
    Array.from({ length: state === 1 ? 186 : state === 2 ? 0 : plugins.length }, (_, i) => {
      const sample = plugins[i % plugins.length] ?? plugins[0];
      return {
        ...sample,
        title:
          sample.title + (i >= plugins.length ? " " + (Math.floor(i / plugins.length) + 1) : ""),
        summary: p.s.long ? longText : sample.summary,
        id: String(i),
      };
    }),
  );
  const selected = () => items().find((x) => x.id === key());
  function refresh() {
    load(true);
    setTimeout(() => {
      fail(false);
      load(false);
    }, 400);
  }
  return (
    <div class="oc-app-surface">
      <CatalogList
        label="Search installed plugins"
        items={error() ? [] : items()}
        onOpen={open}
        empty={
          error() ? (
            <InlineAlert
              tone="danger"
              action={
                <Button size="sm" busy={busy()} onClick={refresh}>
                  Try again
                </Button>
              }
            >
              Unable to load plugins.
            </InlineAlert>
          ) : (
            <div class="settings-empty oc-empty" role="status">
              <div class="oc-empty-content">
                <p class="oc-empty-description">
                  {items().length
                    ? "No installed plugins match your search."
                    : "No plugins installed yet."}
                </p>
              </div>
            </div>
          )
        }
        advanced={
          <div class="settings-stack">
            <SettingsSection
              title="Advanced"
              carapace
              description="Global plugin loading, allow and deny lists, and capability slot ownership."
              actions={<RefreshButton label="Reload" busy={busy()} onClick={refresh} />}
            >
              <Show when={!busy()} fallback={<SettingsLoadingSkeleton label="Loading…" />}>
                <div class="settings-empty">
                  <span role="status">
                    OpenClaw can’t show advanced plugin settings because it doesn’t know which
                    fields to display.
                  </span>
                </div>
              </Show>
            </SettingsSection>
          </div>
        }
      />
      <Show when={selected()}>
        {(item) => (
          <Dialog
            title={item().title}
            onClose={() => open("")}
            actions={<Button onClick={() => open("")}>Done</Button>}
          >
            <SettingsToggleRow
              title="Enabled"
              description={item().summary}
              checked={item().enabled}
              onChange={(enabled) => {
                setItems((old) => old.map((x) => (x.id === key() ? { ...x, enabled } : x)));
              }}
            />
          </Dialog>
        )}
      </Show>
    </div>
  );
}
export function ChannelsExample(p: { s: Scenario }) {
  const readonly = p.s.state === 2;
  const [items, update] = createSignal<ChannelItem[]>(
    channels.map((x, i) => ({
      ...x,
      summary: p.s.long
        ? longText
        : p.s.state === 1 && i < 2
          ? i
            ? "Last message just now"
            : "Last message 2m ago"
          : x.summary,
      state: i === 0 && p.s.state === 1 ? "Configured" : "state" in x ? x.state : undefined,
      kind: i === 0 && p.s.state === 1 ? "muted" : i === 2 ? "danger" : "ok",
    })),
  );
  const [name, open] = createSignal("");
  const [busy, refresh] = createSignal(false);
  const selected = () => items().find((i) => i.title === name());
  function switchChannel(on: boolean) {
    update((old) =>
      old.map((x) =>
        x.title === name()
          ? { ...x, state: on ? "Running" : "Stopped", kind: on ? "ok" : "muted" }
          : x,
      ),
    );
  }
  return (
    <div class="settings-stack">
      <SettingsSection
        title="Your channels"
        actions={
          <RefreshButton
            class="channels-refresh"
            label="Refresh"
            busy={busy()}
            onClick={() => {
              refresh(true);
              setTimeout(() => refresh(false), 470);
            }}
          />
        }
      >
        <For each={items().filter((x) => x.state)} keyed={(x) => x.title}>
          {(row) => <ChannelAccount item={row()} onOpen={() => open(row().title)} />}
        </For>
      </SettingsSection>
      <SettingsSection title="Add a channel" description="Choose a messaging app to set up.">
        <Show
          when={!readonly}
          fallback={
            <InlineAlert tone="info" role="note">
              You can view channels, but only admins can change them.
            </InlineAlert>
          }
        >
          <For each={items().filter((x) => !x.state)} keyed={(x) => x.title}>
            {(row) => (
              <ChannelAccount
                item={row()}
                disabled={readonly}
                onOpen={() => open(row().title)}
                onSetup={row().letters === "+" ? undefined : () => open(row().title)}
              />
            )}
          </For>
        </Show>
      </SettingsSection>
      <Show when={readonly}>
        <SettingsSection
          title="DM access requests"
          description="Review people waiting to send direct messages to pairing-protected channels."
          actions={
            <RefreshButton
              class="channels-refresh"
              label="Refresh"
              tooltip="Refresh"
              disabled
              onClick={() => refresh(false)}
            />
          }
        >
          <div class="settings-row channels-pairing-feedback" data-settings-info="">
            <SettingsStatus
              kind="warn"
              label="You don’t have permission to review DM access requests."
            />
          </div>
        </SettingsSection>
      </Show>
      <Show when={selected()}>
        {(item) => (
          <Dialog
            title={item().title}
            onClose={() => open("")}
            actions={<Button onClick={() => open("")}>Done</Button>}
          >
            <Show
              when={item().letters !== "+"}
              fallback={<PluginExample s={{ ...p.s, state: 0 }} />}
            >
              <SettingsToggleRow
                title="Enabled"
                description={item().summary}
                disabled={readonly}
                checked={item().state === "Running"}
                onChange={switchChannel}
              />
              <Show when={readonly}>
                <p role="status">You can view these settings. Editing requires permission.</p>
              </Show>
            </Show>
          </Dialog>
        )}
      </Show>
    </div>
  );
}
export function LabsExample(p: { s: Scenario }) {
  const owner = createLabSettings(
    "default",
    p.s.state === 1 ? "pending" : p.s.state === 2 ? "rejected" : "idle",
  );
  return (
    <openclaw-labs-page>
      <LabControls owner={owner} long={p.s.long} complete />
    </openclaw-labs-page>
  );
}
export function LogExample(p: { s: Scenario }) {
  return (
    <div class="content content--logs-page">
      <div class="settings-workspace settings-workspace--fill-height">
        <div class="settings-workspace__body">
          <div class="settings-page settings-page--wide">
            <LogViewer
              events={
                p.s.state === 2
                  ? []
                  : p.s.long
                    ? logs.map((row) => ({ ...row, message: longText }))
                    : logs
              }
              file="/tmp/openclaw/openclaw-gateway.log"
              initialLevels={p.s.state === 1 ? ["error"] : undefined}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
