import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { SettingsRow, SettingsSection, SettingsStatus } from "../components/solid/settings-ui.tsx";
import { OptionCard } from "../components/option-card.tsx";
type Options = Parameters<typeof OptionCard>[0]["props"];
export function Connection(p: {
  header: JSX.Element;
  intro: JSX.Element;
  choices?: Options;
  children?: JSX.Element;
  composer?: JSX.Element;
  messagesRef?: (el: HTMLDivElement) => void;
}) {
  return (
    <section class="custodian custodian--page">
      <header class="custodian__header custodian__column custodian__header--minimal">
        <div class="custodian__header-actions">{p.header}</div>
      </header>
      <openclaw-custodian-surface class="custodian__column">
        <section class="custodian-surface">
          <div class="custodian__messages" aria-live="polite" ref={(el) => p.messagesRef?.(el)}>
            {p.intro}
            <Show when={p.choices}>
              {(options) => (
                <div class="custodian__option-card">
                  <OptionCard props={options()} />
                </div>
              )}
            </Show>
            {p.children}
          </div>
          {p.composer}
        </section>
      </openclaw-custodian-surface>
    </section>
  );
}
export function ConnectionSection(p: {
  title: string;
  status: string;
  kind: "ok" | "warn" | "running" | "danger";
  host: string;
  tick?: string;
  children?: JSX.Element;
  actions: JSX.Element;
  feedback?: JSX.Element;
}) {
  return (
    <openclaw-connection-page class="shell--settings">
      <SettingsSection title={p.title}>
        <SettingsRow
          role="status"
          title={<SettingsStatus kind={p.kind} label={p.status} />}
          description={
            <span class="connection-facts">
              <span class="connection-facts__items">
                <span>{p.host}</span>
                <Show when={p.tick}>
                  <span>{p.tick}</span>
                </Show>
              </span>
            </span>
          }
        />
        {p.children}
        <div class="settings-row connection-actions">
          <div class="settings-row__text">
            <span class="settings-row__desc" role="status">
              {p.feedback}
            </span>
          </div>
          <div class="settings-row__control connection-actions__buttons">{p.actions}</div>
        </div>
      </SettingsSection>
    </openclaw-connection-page>
  );
}
