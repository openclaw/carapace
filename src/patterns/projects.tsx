import { For, Show, createSignal, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon, sessionIcon } from "../components/solid/icon.tsx";
import { IconButton, iconButtonClass } from "../components/solid/icon-button.tsx";
import type { Person } from "../components/controls.tsx";
import { AgentAvatar } from "../components/agent-avatar.tsx";
import { Menu } from "../components/solid/menu.tsx";
export type ProjectEntry = {
  id: string;
  title: string;
  facts: readonly string[];
  state?: string;
  error?: string;
  owner?: Person;
  removed?: boolean;
};
export type ProjectAction = "details" | "rename" | "remove" | "restore";
export function ProjectList(p: {
  title: string;
  items: readonly ProjectEntry[];
  worktrees?: boolean;
  empty?: JSX.Element;
  onAction: (action: ProjectAction, entry: ProjectEntry) => void;
}) {
  return (
    <Show when={p.items.length} fallback={p.empty}>
      <section class="session-list__group" aria-label={p.title}>
        <div class="session-list__heading">
          {p.title}
          <span class={p.worktrees ? "worktrees-count" : "projects-group__count"}>
            {p.items.length}
          </span>
        </div>
        <div class="session-list__rows" role="list">
          <For each={p.items} keyed={(entry) => entry.id}>
            {(entry) => {
              const id = createUniqueId();
              const [menuOpen, setOpen] = createSignal(false);
              const act = (action: ProjectAction) => p.onAction(action, entry());
              const facts = () => entry().facts;
              return (
                <div class="session-row-item" role="listitem">
                  <div
                    class={[
                      "session-row",
                      { "session-row--menu-open": menuOpen(), "worktree-row": p.worktrees },
                    ]}
                  >
                    <span class="session-row__lead">
                      <Show
                        when={entry().owner}
                        fallback={
                          <Show
                            when={p.worktrees}
                            fallback={
                              <span class="session-row__agent projects-row__icon">
                                <Icon name="folder" />
                              </span>
                            }
                          >
                            <span class="session-row__agent worktree-row__icon" aria-hidden="true">
                              {sessionIcon(facts()[2] === "Workboard" ? "kanban" : "gitBranch", 16)}
                            </span>
                          </Show>
                        }
                      >
                        {(owner) => (
                          <AgentAvatar person={owner()} class="session-row__agent" decorative />
                        )}
                      </Show>
                    </span>
                    <Show
                      when={p.worktrees}
                      fallback={
                        <button
                          type="button"
                          class="session-row__main projects-row__main"
                          aria-label={entry().title}
                          aria-describedby={id}
                          onClick={() => act("details")}
                        >
                          <span class="session-row__title">{entry().title}</span>
                          <span class="session-row__facts" id={id}>
                            <For each={facts().slice(0, -1)}>
                              {(fact) => <span class="session-row__fact">{fact}</span>}
                            </For>
                            <span class="session-row__fact session-row__fact--mono">
                              {facts().at(-1)}
                            </span>
                          </span>
                        </button>
                      }
                    >
                      <div class="session-row__main">
                        <span class="session-row__title worktree-row__name" title={entry().title}>
                          <span>{entry().title.slice(0, -10)}</span>
                          <span>{entry().title.slice(-10)}</span>
                        </span>
                        <span class="session-row__facts" id={id}>
                          <span
                            class="session-row__fact session-row__fact--mono"
                            title={facts()[0]}
                          >
                            <Icon name="gitBranch" />
                            {facts()[0]}
                          </span>
                          <span class="session-row__fact">{facts()[1]}</span>
                          <Show when={facts()[2]}>
                            <span class="session-row__fact">
                              <a
                                href={"#" + id}
                                class="worktree-row__owner"
                                title={facts()[2]}
                                onClick={(e) => {
                                  e.preventDefault();
                                  act("details");
                                }}
                              >
                                {facts()[2]}
                              </a>
                            </span>
                          </Show>
                        </span>
                      </div>
                    </Show>
                    <span class="session-row__end">
                      <Show
                        when={!entry().removed}
                        fallback={
                          <button
                            type="button"
                            class="btn btn--sm worktree-row__restore"
                            onClick={() => act("restore")}
                          >
                            Restore
                          </button>
                        }
                      >
                        <Show
                          when={p.worktrees}
                          fallback={
                            <Show when={entry().state}>
                              <span class="session-row__fact projects-row__shared session-row__state">
                                <Icon name="users" aria-label="Shared with" />
                                {entry().state}
                              </span>
                            </Show>
                          }
                        >
                          <span class="session-row__state">
                            <Show
                              when={entry().error}
                              fallback={<span class="session-row__time">{entry().state}</span>}
                            >
                              <span class="worktree-row__warning" title={entry().error}>
                                {sessionIcon("circleAlert", 14)}Cleanup stopped
                              </span>
                            </Show>
                          </span>
                        </Show>
                        <Show when={!entry().owner}>
                          <span class="session-row__actions">
                            <Show when={p.worktrees}>
                              <IconButton
                                size={28}
                                glyph="row"
                                class="worktree-row__hover"
                                icon="trash"
                                label={"Delete: " + entry().title}
                                onClick={() => act("remove")}
                              />
                            </Show>
                            <Menu
                              id={"project-menu-" + id}
                              lazy
                              label={
                                (p.worktrees ? "Worktree" : "Project") +
                                " actions: " +
                                entry().title
                              }
                              placement="bottom-end"
                              triggerClass={iconButtonClass({ size: 28, glyph: "row" })}
                              trigger={<Icon name="moreHorizontal" />}
                              items={[
                                p.worktrees
                                  ? { id: "details", label: "Details", icon: <Icon name="info" /> }
                                  : { id: "rename", label: "Rename", icon: <Icon name="pencil" /> },
                                {
                                  id: "remove",
                                  label: p.worktrees ? "Delete" : "Remove",
                                  icon: <Icon name="trash" />,
                                  variant: "danger",
                                },
                              ]}
                              onOpenChange={setOpen}
                              onSelect={(item) =>
                                act(
                                  item.id === "remove"
                                    ? "remove"
                                    : p.worktrees
                                      ? "details"
                                      : "rename",
                                )
                              }
                            />
                          </span>
                        </Show>
                      </Show>
                    </span>
                  </div>
                </div>
              );
            }}
          </For>
        </div>
      </section>
    </Show>
  );
}
