import type { JSX } from "@solidjs/web";
import { For, Show, createSignal, createUniqueId } from "solid-js";
import { SettingsSegmented } from "../components/solid/settings-ui.tsx";
import { Icon } from "../components/solid/icon.tsx";
export type WorkshopRevision = {
  name: string;
  tag: string;
  desc: string;
  time: string;
  uses?: string;
  lines: readonly (readonly ["add" | "remove" | "same", string])[];
};
export type WorkshopAction = "open" | "discard" | "apply";
export function RevisionPreview(p: { entry: WorkshopRevision }) {
  return (
    <div class="sw-row__preview" role="group" aria-label="Draft preview">
      <Show
        when={p.entry.tag === "Update"}
        fallback={
          <div class="sw-well">
            <div class="sw-markdown chat-text">
              <ol>
                <For each={p.entry.lines}>{(line) => <li>{line[1]}</li>}</For>
              </ol>
            </div>
          </div>
        }
      >
        <div class="sw-diff">
          <div class="sw-diff__legend">
            <span class="sw-diff__key sw-diff__key--remove">Live skill</span>
            <span class="sw-diff__key sw-diff__key--add">Draft</span>
          </div>
          <div class="sw-diff__lines" role="table">
            <For each={p.entry.lines}>
              {(line) => (
                <div role="row" class={["sw-diff__line", "sw-diff__line--" + line[0]]}>
                  <span class="sw-diff__sign" aria-hidden="true">
                    {line[0] === "add" ? "+" : line[0] === "remove" ? "−" : ""}
                  </span>
                  <span class="sw-diff__text" role="cell">
                    {line[1]}
                  </span>
                </div>
              )}
            </For>
          </div>
        </div>
      </Show>
    </div>
  );
}
export function ToolPanel(p: {
  drafts: readonly WorkshopRevision[];
  learnedCount: number;
  history: JSX.Element;
  learned: JSX.Element;
  onAction: (action: WorkshopAction, entry: WorkshopRevision) => void;
}) {
  const [view, choose] = createSignal("Drafts");
  const [active, select] = createSignal<string | undefined>(p.drafts[0]?.name);
  return (
    <section class="sw-library" aria-label="Skill workshop views">
      <div class="sw-library__bar sw-views-bar">
        <SettingsSegmented
          mode="buttons"
          class="sw-views"
          ariaLabel="Skill workshop views"
          value={view()}
          options={[
            {
              value: "Drafts",
              label: (
                <>
                  Drafts <span class="settings-count">{p.drafts.length}</span>
                </>
              ),
            },
            { value: "History", label: "History" },
            {
              value: "Learned skills",
              label: (
                <>
                  Learned skills <span class="settings-count">{p.learnedCount}</span>
                </>
              ),
            },
          ]}
          onChange={(value) => {
            choose(value);
          }}
        />
      </div>
      <Show when={view() === "History"}>{p.history}</Show>
      <Show when={view() === "Learned skills"}>{p.learned}</Show>
      <Show when={view() === "Drafts"}>
        <div class="sw-list__rows sw-queue">
          <For
            each={p.drafts}
            keyed={(d) => d.name}
            fallback={
              <div class="settings-empty" role="status">
                No drafts to review.
              </div>
            }
          >
            {(entry) => {
              const open = () => active() === entry().name;
              const toggle = () => select(open() ? undefined : entry().name);
              const id = createUniqueId();
              const act = (action: WorkshopAction) => p.onAction(action, entry());
              const count = (kind: string) => entry().lines.filter((x) => x[0] === kind).length;
              const actions = () => (
                <>
                  <button
                    type="button"
                    class="btn btn--sm oc-action"
                    title="Delete this draft without changing the skill."
                    onClick={() => act("discard")}
                  >
                    Discard
                  </button>
                  <button type="button" class="btn btn--sm primary" onClick={() => act("apply")}>
                    Apply
                  </button>
                </>
              );
              return (
                <div class={["sw-row sw-row--draft", { "sw-row--open": open() }]}>
                  <div class="sw-row__head">
                    <button
                      type="button"
                      class="sw-row__main"
                      aria-controls={open() ? id : undefined}
                      aria-expanded={open() ? "true" : "false"}
                      onClick={toggle}
                    >
                      <span class="sw-row__chevron" aria-hidden="true">
                        <Icon name="chevronRight" />
                      </span>
                      <span class="sw-tile" aria-hidden="true">
                        <Icon name="wandSparkles" />
                      </span>
                      <span class="sw-row__text">
                        <span class="sw-row__title">
                          <span class="sw-row__name">{entry().name}</span>
                          <span class={["sw-tag", { "sw-tag--new": !entry().uses }]}>
                            {entry().tag}
                          </span>
                          <Show when={open() && entry().uses}>
                            <span class="sw-row__counts">
                              <span class="sw-row__count--add">+{count("add")}</span>
                              <span class="sw-row__count--remove">−{count("remove")}</span>
                            </span>
                          </Show>
                        </span>
                        <span class="sw-row__desc">{entry().desc}</span>
                        <span class="sw-row__meta">
                          <Show when={entry().uses}>
                            <span class="sw-row__meta-uses">{entry().uses}</span>
                          </Show>
                          <span class="sw-row__meta-when">{entry().time}</span>
                        </span>
                      </span>
                    </button>
                    <Show when={!open()}>
                      <div class="sw-row__aside sw-row__aside--draft">{actions()}</div>
                    </Show>
                  </div>
                  <Show when={open()}>
                    <div class="sw-row__body" id={id}>
                      <RevisionPreview entry={entry()} />
                      <div class="sw-row__foot">
                        <Show when={entry().uses}>
                          <span class="sw-row__note">
                            The current version is saved first, so you can undo.
                          </span>
                        </Show>
                        <button
                          type="button"
                          class="btn btn--sm oc-action"
                          onClick={() => act("open")}
                        >
                          Open draft
                        </button>
                        {actions()}
                      </div>
                    </div>
                  </Show>
                </div>
              );
            }}
          </For>
        </div>
      </Show>
    </section>
  );
}
