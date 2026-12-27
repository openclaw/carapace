import { ModelPicker } from "./model-picker.tsx";
import { Show, createSignal, For } from "solid-js";
import { AgentPicker, type AgentOption } from "../components/agent-select.tsx";
import { Picker } from "../components/solid/picker.tsx";
import { Popover, type PopoverHandle } from "../components/solid/popover.tsx";
import { Icon } from "../components/solid/icon.tsx";
import { Button } from "../components/controls.tsx";
import { SettingsGroup, SettingsToggleRow, SettingsRow } from "../components/solid/settings-ui.tsx";
import { SettingsDisclosure } from "../components/solid/settings-disclosure.tsx";
import { InlineAlert } from "../components/solid/inline-alert.tsx";

export type ScheduleDraft = {
  prompt: string;
  unit: string;
  interval: number;
  agent: string;
  send: string;
  start?: string;
  end?: string;
  model: string;
  runsIn: string;
  report: string;
  enabled: boolean;
};
const opts = (labels: string[]) => labels.map((label) => ({ label, value: label }));
export function Schedule(p: {
  initial: ScheduleDraft;
  agents: readonly AgentOption[];
  models: string[];
  error?: string;
  pending?: boolean;
  edit?: boolean;
  onSave: (next: ScheduleDraft) => void;
  onCancel: () => void;
  onRetry?: () => void;
}) {
  const [draft, change] = createSignal(p.initial);
  const [hours, limit] = createSignal(!!p.initial.start);
  const [daily, repeat] = createSignal(p.initial.unit === "Days" && p.initial.interval === 1);
  const update = (fields: Partial<ScheduleDraft>) =>
    change((current) => ({ ...current, ...fields }));
  const [intervalText, setIntervalText] = createSignal(String(p.initial.interval || ""));
  const interval = () => {
    const text = intervalText().trim();
    const value = Number(text);
    return /^[0-9]+$/.test(text) && Number.isSafeInteger(value) && value > 0 ? value : undefined;
  };
  const valid = () =>
    !!draft().prompt.trim() &&
    (daily() || interval() !== undefined) &&
    (!hours() || !!(draft().start && draft().end));
  let schedule: PopoverHandle | undefined;
  function choice(title: string, key: "report" | "send" | "runsIn", labels: string[]) {
    return (
      <SettingsRow
        title={title}
        control={
          <div class="cron-control">
            <Picker
              value={draft()[key]}
              label={title}
              options={opts(labels)}
              onChange={(v) => update({ [key]: v })}
            />
          </div>
        }
      />
    );
  }
  return (
    <section
      class={["cron-page cron-page--detail", { "cron-page--create": !p.edit }]}
      data-panel-mode={p.edit ? "job" : "create"}
      data-view="edit"
    >
      <div class="settings-page">
        <div class="cron-detail-header">
          <div class="cron-detail-header__copy">
            <h1 class="cron-detail-title">{p.edit ? "Edit automation" : "New automation"}</h1>
          </div>
        </div>
        <div class="cron-tab-panel">
          <div class="cron-editor-layout">
            <fieldset
              class="cron-editor"
              disabled={p.pending}
              aria-busy={p.pending ? "true" : "false"}
            >
              <div class="cron-prompt cron-prompt--editing">
                <div class="cron-prompt__sheet">
                  <textarea
                    class="cron-prompt__text"
                    aria-label="Prompt"
                    aria-required="true"
                    placeholder="Describe what OpenClaw should do…"
                    value={draft().prompt}
                    onInput={(e) => update({ prompt: e.currentTarget.value })}
                  />
                </div>
                <div class="cron-prompt__tray">
                  <div class="cron-prompt__controls">
                    <div class="cron-editor-schedule">
                      <span class="cron-sentence" role="group" aria-label="Repeat">
                        <span class="cron-sentence__row">
                          <span class="cron-sentence__label" aria-hidden="true">
                            Repeat
                          </span>
                          <Popover
                            id="repeat"
                            label="Repeat"
                            triggerAriaLabel={"Repeat: " + (daily() ? "Daily" : "Every")}
                            triggerClass="cron-sentence__part"
                            class="cron-sentence__menu"
                            placement="bottom-start"
                            ref={(m) => (schedule = m)}
                            trigger={
                              <span class="cron-sentence__text">
                                {daily() ? "Daily" : "Every"}
                                <Icon name="chevronDown" />
                              </span>
                            }
                          >
                            <div class="cron-sentence__choices" role="group" aria-label="Repeat">
                              <For each={["Every", "Daily"]}>
                                {(label) => (
                                  <button
                                    type="button"
                                    class="cron-sentence__choice"
                                    aria-pressed={
                                      (label === "Daily") === daily() ? "true" : "false"
                                    }
                                    onClick={() => {
                                      repeat(label === "Daily");
                                      schedule?.hide();
                                    }}
                                  >
                                    {label}
                                  </button>
                                )}
                              </For>
                            </div>
                          </Popover>
                        </span>
                      </span>
                      <Show when={!daily()}>
                        <span class="cron-sentence__row">
                          <span class="cron-sentence__label" aria-hidden="true">
                            Every
                          </span>
                          <span class="cron-tray-pair">
                            <input
                              class="settings-input cron-tray-input"
                              type="text"
                              inputmode="numeric"
                              aria-label="Every"
                              aria-required="true"
                              aria-invalid={interval() === undefined ? "true" : "false"}
                              value={intervalText()}
                              placeholder="30"
                              onInput={(e) => setIntervalText(e.currentTarget.value)}
                            />
                            <span class="cron-tray-picker">
                              <Picker
                                label="Unit"
                                value={draft().unit}
                                options={opts(["Minutes", "Hours", "Days"])}
                                onChange={(v) => update({ unit: v })}
                              />
                            </span>
                          </span>
                        </span>
                      </Show>
                    </div>
                    <span class="cron-prompt__run-controls" data-picker-below="">
                      <ModelPicker
                        below
                        models={p.models.map((label) => ({
                          value: label,
                          label,
                          provider: "Example",
                        }))}
                        value={draft().model}
                        onChange={(model) => update({ model })}
                      />
                    </span>
                  </div>
                </div>
              </div>
              <Show when={p.error}>
                <InlineAlert
                  tone="danger"
                  action={
                    p.onRetry ? (
                      <Button size="sm" onClick={() => p.onRetry?.()}>
                        Retry
                      </Button>
                    ) : undefined
                  }
                >
                  {p.error}
                </InlineAlert>
              </Show>
              <SettingsGroup>
                <SettingsToggleRow
                  title="Only run during set hours"
                  description="Scheduled runs outside these hours are skipped, and one-time runs wait. Manual runs follow it too. Hours can cross midnight."
                  checked={hours()}
                  onChange={(v) => {
                    limit(v);
                    if (v) update({ start: draft().start ?? "09:00", end: draft().end ?? "17:00" });
                  }}
                />
                <Show when={hours()}>
                  <SettingsRow
                    nested
                    title="Hours"
                    control={
                      <div class="cp-line">
                        <input
                          type="time"
                          aria-label="Start time"
                          class="settings-input"
                          value={draft().start}
                          onInput={(e) => update({ start: e.currentTarget.value })}
                        />
                        <input
                          type="time"
                          aria-label="End time"
                          class="settings-input"
                          value={draft().end}
                          onInput={(e) => update({ end: e.currentTarget.value })}
                        />
                      </div>
                    }
                  />
                </Show>
              </SettingsGroup>
              <div class="settings-group cron-editor-section">
                <SettingsRow
                  title="Agent"
                  control={
                    <div class="cron-control">
                      <AgentPicker
                        agents={p.agents}
                        label="Agent"
                        value={draft().agent}
                        onChange={(agent) => update({ agent })}
                      />
                    </div>
                  }
                />
                {choice("Send results", "send", ["Don’t send", "Current chat"])}
                {choice("Runs in", "runsIn", ["Its own session", "Main"])}
                {choice("Report to", "report", ["Don’t send", "Current chat"])}
              </div>
              <SettingsDisclosure class="cron-advanced" info title="Advanced" quiet>
                <SettingsToggleRow
                  title="Enabled"
                  checked={draft().enabled}
                  onChange={(enabled) => {
                    update({ enabled });
                  }}
                />
              </SettingsDisclosure>
              <div class="cron-editor-actions cron-editor-actions--create">
                <Button kind="ghost" onClick={() => p.onCancel()}>
                  Cancel
                </Button>
                <Button
                  kind="primary"
                  busy={p.pending}
                  disabled={!valid()}
                  onClick={() => {
                    const value = daily() ? 1 : interval();
                    if (value === undefined || !valid() || p.pending) return;
                    p.onSave({
                      ...draft(),
                      interval: value,
                      unit: daily() ? "Days" : draft().unit,
                      ...(!hours() ? { start: undefined, end: undefined } : {}),
                    });
                  }}
                >
                  {p.edit ? "Save changes" : "Create automation"}
                </Button>
              </div>
            </fieldset>
          </div>
        </div>
      </div>
    </section>
  );
}
