import { AutomationDetails } from "./automation-details.tsx";
import { Show, createSignal } from "solid-js";
import {
  Button,
  Icon,
  PanelEmptyState,
  Schedule,
  SettingsRow,
  SettingsGroup,
  type ScheduleDraft,
} from "@openclaw/carapace";
import { roster } from "./roster.ts";
import { longText } from "./data.ts";

const models: [string, string] = ["model-small · example", "model-large · example"];
export function AutomationEmpty(p: {
  edit?: boolean;
  paused?: boolean;
  failed?: boolean;
  long?: boolean;
}) {
  const existing = !!p.failed || !!p.paused;
  const [editing, edit] = createSignal(!!p.edit && !existing);
  const [completed, finish] = createSignal(false);
  const [saved, save] = createSignal<ScheduleDraft>();
  const [pending, wait] = createSignal(false);
  const draft = {
    prompt: p.long ? longText : existing ? "Summarize the morning news." : "",
    unit: "Minutes",
    interval: 30,
    agent: "main",
    send: "Don’t send",
    runsIn: "Its own session",
    report: "Don’t send",
    model: models[0],
    enabled: !p.paused,
  };
  return (
    <openclaw-cron-page>
      <Show
        when={editing()}
        fallback={
          <Show
            when={!existing}
            fallback={
              <AutomationDetails
                initial={saved() ?? draft}
                failed={!!p.failed}
                completed={completed()}
                onComplete={() => finish(true)}
                onEdit={(job) => {
                  save(job);
                  edit(true);
                }}
                onToggle={save}
              />
            }
          >
            <Show
              when={saved()}
              fallback={
                <div class="cron-overview-empty">
                  <PanelEmptyState
                    icon={<Icon name="automations" />}
                    heading="Automations"
                    description="Create an automation to schedule work for an agent."
                    action={
                      <span class="row">
                        <Button size="sm" kind="primary" icon="plus" onClick={() => edit(true)}>
                          {" "}
                          New automation
                        </Button>
                      </span>
                    }
                  />
                </div>
              }
            >
              {(job) => (
                <SettingsGroup>
                  <SettingsRow
                    title={job().prompt}
                    description={
                      "Every " + job().interval + " " + job().unit.toLowerCase() + " · Preview only"
                    }
                    control={<Button onClick={() => edit(true)}>Edit</Button>}
                  />
                </SettingsGroup>
              )}
            </Show>
          </Show>
        }
      >
        <Schedule
          initial={saved() ?? draft}
          models={models}
          agents={roster.slice(1)}
          edit={!!saved() || p.paused}
          pending={pending()}
          onCancel={() => edit(false)}
          onSave={(next) => {
            wait(true);
            setTimeout(() => {
              save(next);
              edit(false);
              wait(false);
            }, 300);
          }}
        />
      </Show>
    </openclaw-cron-page>
  );
}
