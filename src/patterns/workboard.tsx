import { SessionStatus } from "../components/workboard-status.tsx";
import { Popover, type PopoverHandle } from "../components/solid/popover.tsx";
import { For, Show, createSignal, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../components/solid/icon.tsx";
import { Menu } from "../components/solid/menu.tsx";
import { AgentAvatar } from "../components/agent-avatar.tsx";
import type { Person } from "../components/controls.tsx";
export type BoardCard = {
  id: string;
  title: string;
  state: string;
  owner: Person;
  session: string;
  linked?: boolean;
  labels: readonly string[];
  priority: "normal" | "low" | "high" | "urgent";
  status: string;
  badge?: string;
  badgeTitle?: string;
  badgeDetail?: string;
  time: string;
};
export type BoardGroup = { id: string; title: string };
type BoardProps = {
  groups: readonly BoardGroup[];
  items: readonly BoardCard[];
  empty?: JSX.Element;
  toolbar?: JSX.Element;
  heading?: JSX.Element;
  compact?: boolean;
  onInspect: (id: string) => void;
  onOpenSession?: (id: string) => void;
  onNew?: (state: string) => void;
  onMove?: (id: string, state: string) => void;
};
function TaskCard(p: { board: BoardProps; item: BoardCard; onDrag: (id: string) => void }) {
  let inspect: PopoverHandle | undefined;
  const open = () => p.board.onInspect(p.item.id);
  const tone = () => {
    const value = p.item.status;
    return value === "idle" ||
      value === "live" ||
      value === "done" ||
      value === "warning" ||
      value === "blocked"
      ? value
      : "idle";
  };

  return (
    <article
      role="button"
      tabindex={0}
      aria-haspopup="dialog"
      aria-expanded="false"
      class={["workboard-card", "priority-" + p.item.priority, "workboard-card--openable"]}
      onClick={(event) => {
        if (!(event.target instanceof Element && event.target.closest("button"))) open();
      }}
      onKeyDown={(e) => {
        if (e.currentTarget === e.target && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          open();
        }
      }}
      draggable={p.board.onMove ? "true" : "false"}
      onDragStart={(e) => {
        p.onDrag(p.item.id);
        e.dataTransfer?.setData("text/plain", p.item.title);
      }}
      onDragEnd={() => p.onDrag("")}
    >
      <header class="workboard-card__title">
        <h3 class="workboard-truncate-two">{p.item.title}</h3>
        <Show
          when={p.board.onMove}
          fallback={
            <div class="workboard-card__header-actions">
              <Show when={p.item.linked}>
                <div class="workboard-card__action-menu">
                  <Popover
                    ref={(h) => (inspect = h)}
                    id={"read-" + p.item.id}
                    label="Card actions"
                    lazy="while-open"
                    triggerClass="workboard-card__menu-trigger"
                    trigger={<Icon name="moreHorizontal" />}
                    class="workboard-card__action-menu-panel"
                    placement="bottom-end"
                  >
                    <div class="workboard-card__menu-group">
                      <button
                        class="btn"
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => {
                          inspect?.hide();
                          open();
                        }}
                      >
                        <Icon name="eye" />
                        <span>View details</span>
                      </button>
                    </div>
                    <Show when={p.board.onOpenSession}>
                      <div class="workboard-card__menu-group">
                        <button
                          class="btn"
                          type="button"
                          onClick={() => {
                            inspect?.hide();
                            p.board.onOpenSession?.(p.item.id);
                          }}
                        >
                          <Icon name="messageSquare" />
                          <span>Open session</span>
                        </button>
                      </div>
                    </Show>
                  </Popover>
                </div>
              </Show>
            </div>
          }
        >
          <div class="workboard-card__header-actions">
            <Menu
              id={"card-" + p.item.id}
              class="workboard-card__action-menu"
              label="Card actions"
              lazy
              placement="bottom-end"
              triggerClass="workboard-card__menu-trigger"
              trigger={<Icon name="moreHorizontal" />}
              items={p.board.groups.map((g) => ({
                id: g.id,
                label: "Move to " + g.title,
                disabled: p.item.state === g.id,
              }))}
              onSelect={(item) => p.board.onMove?.(p.item.id, item.id)}
            />
          </div>
        </Show>
      </header>
      <div class={["workboard-card__session", "workboard-card__session--" + p.item.status]}>
        <span
          class="workboard-agent-chip workboard-agent-avatar"
          role="img"
          aria-label={p.item.owner.name}
        >
          <span>
            <AgentAvatar person={p.item.owner} class="agent-select__avatar" decorative />
          </span>
        </span>
        <span class="workboard-card__session-name workboard-truncate">{p.item.session}</span>
        <span class="workboard-card__session-state">
          <Show when={p.item.linked && !p.item.badge}>
            <span
              class="workboard-card__session-marker"
              role="img"
              aria-label={p.item.status === "live" ? "Running" : "Linked"}
              aria-description={
                p.item.status === "live" ? "Active run in progress" : "No active run"
              }
            >
              <Show when={p.item.status === "live"} fallback={<Icon name="messageSquare" />}>
                <span class="workboard-card__session-icon">
                  <span class="btn__spinner" />
                </span>
              </Show>
            </span>
          </Show>
          <SessionStatus
            presentation={{
              visible: Boolean(p.item.badge),
              label: p.item.badge ?? "",
              tone: tone(),
              title: p.item.badgeTitle,
              detail: p.item.badgeDetail ?? "",
            }}
            context={{ id: "card-status-" + p.item.id, sessionName: p.item.session }}
          />
        </span>
      </div>
      <Show when={p.item.labels.length}>
        <div class="workboard-card__meta">
          <div class="workboard-card__labels">
            <For each={p.item.labels}>
              {(label) => (
                <span class="workboard-chip workboard-truncate workboard-card__label">{label}</span>
              )}
            </For>
          </div>
        </div>
      </Show>
      <footer class="workboard-card__footer">
        <Show when={p.item.priority !== "normal"}>
          <span class="workboard-card__priority">
            <span aria-hidden="true">
              <Icon name={p.item.priority === "low" ? "chevronDown" : "chevronUp"} />
            </span>
            {p.item.priority.charAt(0).toUpperCase() + p.item.priority.slice(1)}
          </span>
        </Show>
        <time class="workboard-card__updated">{p.item.time}</time>
      </footer>
    </article>
  );
}
export function Workboard(p: BoardProps) {
  const [hidden, collapse] = createSignal<string[]>([]);
  const [grab, setGrab] = createSignal("");
  const [target, hover] = createSignal("");
  return (
    <section class="workboard">
      <div class="workboard-main">
        {p.heading}
        {p.toolbar}
        <Show when={p.items.length > 0 || !p.empty} fallback={p.empty}>
          <div class="workboard-board-viewport">
            <div
              class={[
                "workboard-board workboard-board--page",
                p.compact ? "workboard-board--compact" : "workboard-board--comfortable",
              ]}
            >
              <For each={p.groups} keyed={(group) => group.id}>
                {(group) => {
                  const id = () => group().id;
                  const label = () => group().title;
                  const items = createMemo(() => p.items.filter((item) => item.state === id()));
                  const closed = () => hidden().includes(id());
                  const toggle = () =>
                    collapse((old) => (closed() ? old.filter((x) => x !== id()) : [...old, id()]));
                  const title = () => (closed() ? "Expand " : "Collapse ") + label() + " column";
                  function moveCards(state: string) {
                    for (const item of items()) p.onMove?.(item.id, state);
                  }
                  return (
                    <section
                      class={[
                        "workboard-column",
                        "workboard-column--" + id(),
                        {
                          "workboard-column--collapsed": closed(),
                          "workboard-column--drop-target": !!grab() && target() === id(),
                        },
                      ]}
                      aria-label={label() + ", " + items().length}
                      onDragOver={(e) => {
                        if (grab() && p.onMove) {
                          e.preventDefault();
                          hover(id());
                        }
                      }}
                      onDrop={(e) => {
                        if (grab() && p.onMove) {
                          e.preventDefault();
                          p.onMove(grab(), id());
                          setGrab("");
                          hover("");
                        }
                      }}
                    >
                      <Show
                        when={!closed()}
                        fallback={
                          <button
                            class="workboard-column__expand"
                            type="button"
                            aria-label={title()}
                            title={title()}
                            onClick={toggle}
                          >
                            <Icon name="chevronRight" />
                            <span class="workboard-column__collapsed-label">{label()}</span>
                            <span class="workboard-column__count">{items().length}</span>
                          </button>
                        }
                      >
                        <div class="workboard-column__header">
                          <div class="workboard-column__heading">
                            <h2>{label()}</h2>
                            <span class="workboard-column__count">{items().length}</span>
                          </div>
                          <div class="workboard-column__header-actions">
                            <button
                              type="button"
                              class="workboard-column__control workboard-column__collapse"
                              aria-expanded="true"
                              aria-label={title()}
                              title={title()}
                              onClick={toggle}
                            >
                              <span class="workboard-column__direction-icon">
                                <Icon name="chevronLeft" />
                              </span>
                            </button>
                            <Show when={p.onMove}>
                              <Menu
                                class="workboard-column__menu"
                                triggerClass="workboard-column__control"
                                label={label() + " column actions"}
                                placement="bottom-end"
                                id={"column-" + id()}
                                lazy
                                trigger={<Icon name="moreHorizontal" />}
                                items={p.groups.map((g) => ({
                                  id: g.id,
                                  label: "Move all to " + g.title,
                                  disabled: g.id === id() || !items().length,
                                }))}
                                onSelect={(x) => moveCards(x.id)}
                              />
                            </Show>
                            <Show when={p.onNew}>
                              <button
                                type="button"
                                class="workboard-column__control"
                                aria-label={"New card in " + label()}
                                title={"New card in " + label()}
                                onClick={() => p.onNew?.(id())}
                              >
                                <span>
                                  <Icon name="plus" />
                                </span>
                              </button>
                            </Show>
                          </div>
                        </div>
                        <div class="workboard-column__cards">
                          <div class="workboard-column__window">
                            <For each={items()} keyed={(row) => row.id}>
                              {(item) => (
                                <div class="workboard-column__slot">
                                  <div class="workboard-column__item">
                                    <TaskCard
                                      board={p}
                                      item={item()}
                                      onDrag={(card) => {
                                        setGrab(card);
                                        hover("");
                                      }}
                                    />
                                  </div>
                                </div>
                              )}
                            </For>
                          </div>
                        </div>
                      </Show>
                    </section>
                  );
                }}
              </For>
            </div>
          </div>
        </Show>
      </div>
    </section>
  );
}
