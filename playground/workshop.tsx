import { createSignal, For, Show } from "solid-js";
import {
  Button,
  Dialog,
  Icon,
  InlineAlert,
  SettingsSelect,
  SettingsRow,
  SettingsLoadingSkeleton,
  RevisionPreview,
  ToolPanel,
  type WorkshopRevision,
  type WorkshopAction,
} from "@openclaw/carapace";
import { drafts, library, changes } from "./work-samples.ts";
import type { Scenario } from "./scenario.ts";
import { longText } from "./data.ts";
type Skill = { name: string; desc: string; uses: number };
type Previous = { name: string; time: string; change: string; reason: string; group: string };
export function WorkshopExample(p: { s: Scenario }) {
  const [status, showState] = createSignal(p.s.state);
  const [items, change] = createSignal<WorkshopRevision[]>(
    drafts.map((x) => (p.s.long ? { ...x, desc: longText } : x)),
  );
  const [skills, save] = createSignal<Skill[]>([...library]);
  const [history, log] = createSignal<Previous[]>([...changes]);
  const [query, search] = createSignal("");
  const [order, sort] = createSignal("Most used");
  const [active, inspect] = createSignal<{
    title: string;
    description?: string;
    draft?: WorkshopRevision;
  }>();
  const [undo, remember] = createSignal<{
    items: WorkshopRevision[];
    skills: Skill[];
    history: Previous[];
    message: string;
  }>();
  const rows = () =>
    skills()
      .filter((x) => (x.name + " " + x.desc).toLowerCase().includes(query().toLowerCase()))
      .sort((a, b) =>
        order() === "Most used"
          ? b.uses - a.uses
          : order() === "Name"
            ? a.name.localeCompare(b.name)
            : 0,
      );
  function restore() {
    const before = undo();
    if (!before) return;
    change(before.items);
    save(before.skills);
    log(before.history);
    remember(undefined);
  }
  function decide(action: WorkshopAction, draft: WorkshopRevision) {
    if (action === "open") {
      inspect({ title: draft.name, draft });
      return;
    }
    remember({
      items: items(),
      skills: skills(),
      history: history(),
      message: (action === "apply" ? "Applied " : "Discarded ") + draft.name,
    });
    if (action === "apply") {
      const previous = skills().find((row) => row.name === draft.name);
      save((all) => [
        { name: draft.name, desc: draft.desc, uses: previous?.uses ?? 0 },
        ...all.filter((x) => x.name !== draft.name),
      ]);
      log((all) => [
        {
          name: draft.name,
          group: "Today",
          change: previous ? "You updated" : "You created",
          reason: draft.desc,
          time: "Just now",
        },
        ...all,
      ]);
    }
    change((all) => all.filter((x) => x.name !== draft.name));
  }
  const tile = () => (
    <span class="sw-tile" aria-hidden="true">
      <Icon name="wandSparkles" />
    </span>
  );
  const restoreView = () => {
    showState(1);
    setTimeout(() => showState(0), 420);
  };
  return (
    <div class="workshop-sample oc-app-surface">
      <Show
        when={status() !== 2}
        fallback={
          <InlineAlert
            tone="danger"
            action={
              <Button size="sm" onClick={restoreView}>
                Retry
              </Button>
            }
          >
            Couldn’t load the Workshop. Try again. Could not load drafts.
          </InlineAlert>
        }
      >
        <Show when={status() !== 1} fallback={<SettingsLoadingSkeleton carapace />}>
          <Show when={undo()}>
            {(last) => (
              <InlineAlert
                tone="info"
                action={
                  <Button size="sm" onClick={restore}>
                    Undo
                  </Button>
                }
              >
                {last().message}
              </InlineAlert>
            )}
          </Show>
          <ToolPanel
            drafts={items()}
            learnedCount={skills().length}
            onAction={decide}
            history={
              <div class="sw-history-list">
                <For each={[...new Set(history().map((h) => h.group))]}>
                  {(name) => (
                    <section class="sw-group">
                      <h3 class="sw-group__title">{name}</h3>
                      <div class="sw-list__rows sw-queue">
                        <For each={history().filter((x) => x.group === name)}>
                          {(x) => (
                            <div class="sw-row sw-row--history">
                              <button
                                type="button"
                                class="sw-row__main"
                                onClick={() => inspect({ title: x.name, description: x.reason })}
                              >
                                {tile()}
                                <span class="sw-row__text">
                                  <span class="sw-row__name">{x.name}</span>
                                  <span class="sw-row__change">
                                    <span class="sw-row__change-who">{x.change}</span>
                                    <span class="sw-row__change-why">{x.reason}</span>
                                  </span>
                                </span>
                                <span class="sw-row__when">{x.time}</span>
                              </button>
                            </div>
                          )}
                        </For>
                      </div>
                    </section>
                  )}
                </For>
              </div>
            }
            learned={
              <div class="sw-skills">
                <label class="plugin-catalog-search">
                  <span aria-hidden="true">
                    <Icon name="search" />
                  </span>
                  <input
                    type="search"
                    class="settings-input"
                    aria-label="Search skills"
                    placeholder="Search skills"
                    value={query()}
                    onInput={(e) => search(e.currentTarget.value)}
                  />
                </label>
                <div class="sw-library__bar">
                  <label class="sw-sort">
                    <span class="sr-only">Sort skills</span>
                    <SettingsSelect
                      value={order()}
                      aria-label="Sort skills"
                      onChange={(e) => sort(e.currentTarget.value)}
                      options={["Most used", "Recently active", "Name"].map((x) => ({
                        label: x,
                        value: x,
                      }))}
                    />
                  </label>
                </div>
                <div class="sw-list__rows sw-grid">
                  <For
                    each={rows()}
                    fallback={
                      <div class="settings-empty" role="status">
                        No matching skills.
                      </div>
                    }
                  >
                    {(x) => (
                      <div class="sw-row">
                        <button
                          type="button"
                          class="sw-row__main"
                          onClick={() => inspect({ title: x.name, description: x.desc })}
                        >
                          {tile()}
                          <span class="sw-row__text">
                            <span class="sw-row__name">{x.name}</span>
                            <span class="sw-row__desc">{x.desc}</span>
                          </span>
                        </button>
                        <div class="sw-row__aside">
                          <span class="sw-row__uses">
                            {x.uses} {x.uses === 1 ? "use" : "uses"}
                          </span>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            }
          />
          <Show when={active()}>
            {(item) => (
              <Dialog
                title={item().title}
                onClose={() => inspect(undefined)}
                actions={<Button onClick={() => inspect(undefined)}>Done</Button>}
              >
                <Show
                  when={item().draft}
                  fallback={<SettingsRow title={item().title} description={item().description} />}
                >
                  {(d) => <RevisionPreview entry={d()} />}
                </Show>
              </Dialog>
            )}
          </Show>
        </Show>
      </Show>
    </div>
  );
}
