import { Show, For, createSignal } from "solid-js";
import {
  AgentAvatar,
  Button,
  Facepile,
  Picker,
  SettingsDisclosure,
  SettingsGroup,
  SettingsPageHeader,
  SettingsRow,
  SettingsSecretInput,
  SettingsSection,
  SettingsStatus,
  SettingsToggleRow,
  SettingsWorkspace,
} from "@openclaw/carapace";
import { longText, longTitle } from "./data.ts";
import { makers, roster } from "./roster.ts";
import type { Scenario } from "./scenario.ts";
export function AgentIdentityExamples(p: { s: Scenario }) {
  if (p.s.state === 1)
    return (
      <Facepile people={[...makers.map(({ name }) => ({ name })), { name: "Alex" }]} limit={3} />
    );
  return (
    <div class="sessions-hub">
      <div class="session-list">
        <section class="session-list__group">
          <div class="session-list__heading">Agents</div>
          <div class="session-list__rows" role="list">
            <For each={[roster[4].person, roster[2].person, roster[1].person]}>
              {(person) => (
                <div class="session-row" role="listitem">
                  <span class="session-row__lead">
                    <AgentAvatar
                      person={p.s.state === 2 ? { ...person, image: undefined } : person}
                      class="session-row__agent"
                    />
                  </span>
                  <span class="session-row__main">
                    <span class="session-row__title">{person.name}</span>
                  </span>
                </div>
              )}
            </For>
          </div>
        </section>
      </div>
    </div>
  );
}
export function PushStatus() {
  return (
    <SettingsSection title="Push notifications">
      <SettingsRow
        title="Status"
        description="Allow notifications in this site’s browser permissions."
        control={<SettingsStatus kind="danger" label="Blocked" />}
      />
    </SettingsSection>
  );
}
export function MessagesGroup(p: { s: Scenario }) {
  const [value, setValue] = createSignal("");
  const [notify, toggle] = createSignal(false);
  return (
    <section class="settings-section">
      <div class="settings-section__header">
        <h2 class="settings-section__heading">Messages</h2>
      </div>
      <p class="settings-section__desc">Message handling and routing settings</p>
      <div class="config-tier-groups">
        <SettingsGroup>
          <div class="settings-row settings-row--field">
            <div class="settings-row__text">
              <span class="settings-row__title">Outbound response prefix</span>
              <span class="settings-row__desc config-field__summary">
                {p.s.long ? longText : "Optional text prepended to outbound replies."}
              </span>
            </div>
            <div class="settings-row__control">
              <input
                class="settings-input"
                type="text"
                aria-label="Outbound response prefix"
                value={value()}
                onInput={(e) => setValue(e.currentTarget.value)}
              />
            </div>
          </div>
        </SettingsGroup>
        <SettingsDisclosure title="Advanced settings" class="config-advanced-disclosure" info>
          <SettingsToggleRow
            title="Show acknowledgements"
            checked={notify()}
            onChange={(v) => {
              toggle(v);
            }}
          />
        </SettingsDisclosure>
      </div>
    </section>
  );
}
export function NotificationHeading(p: { s: Scenario }) {
  const title = () => (p.s.long || p.s.state === 2 ? longTitle : "Notifications");
  return (
    <>
      <div class="topnav-shell" aria-hidden="true">
        <span class="topbar-page-title">{title()}</span>
      </div>
      <div class="content content--settings-page content--settings-workspace">
        <SettingsPageHeader
          title={title()}
          subtitle={p.s.state === 1 ? undefined : "Choose when you get notifications."}
        />
        <Show when={p.s.state !== 1}>
          <SettingsWorkspace>
            <div class="config-content">
              <div class="settings-page">
                <PushStatus />
              </div>
            </div>
          </SettingsWorkspace>
        </Show>
      </div>
    </>
  );
}
export function DisplayName(p: { s: Scenario }) {
  const [saved, save] = createSignal("Riley");
  const [name, type] = createSignal(p.s.state === 1 ? "" : p.s.state === 2 ? "Morgan" : "Riley");
  const [rejected, reject] = createSignal(p.s.state === 1);
  const [done, show] = createSignal(false);
  const invalid = () => rejected() && !name().trim();
  function commit() {
    if (p.s.state === 2) return;
    if (!name().trim()) {
      reject(true);
      return;
    }
    save(name().trim());
    type(name().trim());
    show(true);
  }
  return (
    <SettingsGroup>
      <SettingsRow
        title="Display name"
        description={p.s.long ? longText : "Shown to other people using OpenClaw."}
        control={
          <form
            class="identity-name-control"
            onSubmit={(e) => {
              e.preventDefault();
              commit();
            }}
          >
            <input
              class="settings-input"
              type="text"
              maxlength={256}
              aria-label="Display name"
              value={name()}
              readonly={p.s.state === 2}
              aria-invalid={invalid() ? "true" : undefined}
              aria-describedby={invalid() ? "name-error" : undefined}
              onInput={(e) => {
                reject(false);
                show(false);
                type(e.currentTarget.value);
              }}
            />
            <Button type="submit" size="sm" disabled={p.s.state === 2 || name().trim() === saved()}>
              {p.s.state === 2 ? "Saving…" : "Save"}
            </Button>
          </form>
        }
      />
      <Show when={invalid()}>
        <div class="settings-row identity-error" role="alert">
          <span class="settings-row__desc" id="name-error">
            Enter a display name.
          </span>
        </div>
      </Show>
      <Show when={done()}>
        <SettingsRow title="Saved in this preview" role="status" />
      </Show>
    </SettingsGroup>
  );
}
export function ConnectionField(p: { s: Scenario }) {
  const [key, change] = createSignal(p.s.state === 2 ? "" : "example-only");
  const [visible, reveal] = createSignal(p.s.state === 1);
  return (
    <openclaw-connection-page>
      <SettingsGroup>
        <SettingsRow
          setting="gateway.secret"
          title="Gateway secret"
          stackedOnNarrow
          description={
            p.s.long
              ? longText
              : "Tokens are saved for this tab after connecting. Passwords are never stored."
          }
          control={
            <div class="settings-input-with-hint">
              <SettingsSecretInput
                ariaLabel="Gateway secret"
                value={key()}
                visible={visible()}
                onInput={change}
                onToggle={() => reveal((x) => !x)}
                toggleLabel="Toggle secret visibility"
                placeholder="Paste the token or type the password"
              />
            </div>
          }
        />
      </SettingsGroup>
    </openclaw-connection-page>
  );
}
const system = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const serif = 'Georgia, "Times New Roman", serif';
const typefaces: [string, string, string][] = [
  ["Theme default", "Claw · Instrument Sans", '"Instrument Sans", ' + system],
  ["Instrument Sans", "Contemporary and crisp", '"Instrument Sans", ' + system],
  ["Geist", "Clean and precise", "Geist, " + system],
  ["DM Sans", "Warm and versatile", '"DM Sans", ' + system],
  ["IBM Plex Sans", "Engineered and humanist", '"IBM Plex Sans", ' + system],
  ["Space Grotesk", "Geometric with character", '"Space Grotesk", ' + system],
  [
    "Atkinson Hyperlegible",
    "Distinct shapes for easy reading",
    '"Atkinson Hyperlegible Next", ' + system,
  ],
  ["Fraunces", "Expressive reading serif", "Fraunces, " + serif],
  ["Lora", "Calm, literary serif", "Lora, " + serif],
  [
    "JetBrains Mono",
    "Clear, evenly spaced letters",
    '"JetBrains Mono", ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace',
  ],
  ["System", "No webfont", system],
];
export function FontPicker(p: { s: Scenario }) {
  const [font, change] = createSignal("Theme default");
  const stack = () => typefaces.find((x) => x[0] === font())?.[2];
  return (
    <section
      class="settings-section"
      id="settings-appearance-typography"
      style={{ "--font-body": font() === "Theme default" ? undefined : stack() }}
    >
      <SettingsGroup>
        <SettingsRow
          title="Interface font"
          setting="local.fontUi"
          stackedOnNarrow
          control={
            <Picker
              label="Interface font"
              id="settings-font-ui"
              interactionRef={(handle) => {
                if (handle && p.s.state === 1)
                  queueMicrotask(() => {
                    if (handle.trigger.isConnected && !handle.open()) handle.toggle();
                  });
              }}
              value={p.s.state === 1 ? null : font()}
              disabled={p.s.state === 2}
              options={
                p.s.state === 1
                  ? []
                  : typefaces.map(([label, description, family]) => ({
                      value: label,
                      label,
                      description,
                      labelStyle: "font-family: " + family,
                    }))
              }
              onChange={(value) => {
                change(value);
              }}
            />
          }
        />
      </SettingsGroup>
      <Show when={font() !== "Theme default"}>
        <p class="settings-row__desc" style={{ "font-family": stack() }}>
          {p.s.long ? longText : "OpenClaw · A little clarity goes a long way"}
        </p>
      </Show>
    </section>
  );
}
