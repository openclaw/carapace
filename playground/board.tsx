import { Transcript } from "@openclaw/carapace";
import { For, createSignal, createMemo, Show } from "solid-js";
import {
  AgentPicker,
  Button,
  Dialog,
  Field,
  Icon,
  IconButton,
  Menu,
  SettingsRow,
  SettingsSelect,
  SettingsToggleRow,
  Workboard,
  type BoardCard,
} from "@openclaw/carapace";
import { tasks } from "./work-samples.ts";
import { roster } from "./roster.ts";
import { longTitle } from "./data.ts";
import coral from "./assets/coral.svg";
import type { Scenario } from "./scenario.ts";
const groups = Object.keys(tasks).map((title) => ({ id: title.toLowerCase(), title }));
const person = { name: "Molty", image: coral, emoji: "🦞" };
const members = roster.map((member) => (member.value === "main" ? { ...member, person } : member));
const badgeDetails: Record<string, string> = {
  Unknown: "Open the card or refresh to load session details",
  Failed: "Open the session to review the failure",
  "Timed out": "Open the session to review the failure",
  Stopped: "The run was stopped",
  Stale:
    "No recent session activity\n\nThe synthetic session has not reported activity for 45 minutes.",
};
const cards: BoardCard[] = Object.entries(tasks).flatMap(([title, entries]) =>
  entries.map((item, i) => ({
    ...item,
    id: title + i,
    owner: person,
    linked: item.session !== person.name,
    ...("badge" in item
      ? {
          badgeDetail: badgeDetails[item.badge],
          ...(item.badge === "Stale"
            ? { badge: "Stale · 1h 37m", badgeTitle: "No activity for 1h 37m" }
            : {}),
        }
      : {}),
    state: title.toLowerCase(),
  })),
);
type DemoBoard = { id: string; name: string; cards: BoardCard[] };
export function BoardExample(p: { s: Scenario }) {
  const readonly = p.s.state === 2;
  const [boards, save] = createSignal<DemoBoard[]>([
    {
      id: "initial",
      name: "All boards",
      cards:
        p.s.state === 1
          ? []
          : cards.map((c, i) => (i === 0 && p.s.long ? { ...c, title: longTitle } : c)),
    },
  ]);
  const [active, go] = createSignal("initial");
  const [filter, setFilter] = createSignal("all");
  const [compact, toggle] = createSignal(false);
  const [q, search] = createSignal("");
  const [searching, setSearching] = createSignal(false);
  const [agent, select] = createSignal("main");
  const [busy, refresh] = createSignal(false);
  const [mode, open] = createSignal<
    "new" | "view" | "filters" | "board" | "dispatch" | "session"
  >();
  const [task, inspect] = createSignal<BoardCard>();
  const [column, setColumn] = createSignal("todo");
  const [title, edit] = createSignal("");
  const board = () => {
    const current = boards().find((x) => x.id === active()) ?? boards()[0];
    if (!current) throw new Error("The preview needs an initial board");
    return current;
  };
  const owner = () => members.find((a) => a.value === agent())?.person;
  const all = createMemo(() =>
    board().cards.filter(
      (x) =>
        (agent() === "all" || x.owner.name === owner()?.name) &&
        [x.title, x.session, ...x.labels].join(" ").toLowerCase().includes(q().toLowerCase()),
    ),
  );
  const list = () => groups.filter((g) => filter() === "all" || g.id === filter());
  const sorting = () => groups.map((g) => ({ label: g.title, value: g.id }));
  const ready = () => all().filter((entry) => entry.state === "ready");
  function update(fn: (rows: BoardCard[]) => BoardCard[]) {
    if (!readonly)
      save((items) => items.map((b) => (b.id === active() ? { ...b, cards: fn(b.cards) } : b)));
  }
  function move(id: string, state: string) {
    update((rows) => rows.map((c) => (c.id === id ? { ...c, state } : c)));
  }
  function start(state: string, card?: BoardCard) {
    inspect(card);
    edit(card?.title ?? "");
    setColumn(state);
    open(card ? "view" : "new");
  }
  const close = () => open(undefined);
  const clear = () => {
    setFilter("all");
    search("");
    select("main");
    setSearching(false);
  };
  function submit() {
    if (readonly && mode() !== "filters") {
      close();
      return;
    }
    const value = title().trim();
    if (mode() === "board") {
      if (!value) return;
      const id = crypto.randomUUID();
      save((all) => [...all, { id, name: value, cards: [] }]);
      go(id);
      clear();
    } else if (mode() === "dispatch") {
      const ids = ready()
        .slice(0, 3)
        .map((item) => item.id);
      update((rows) =>
        rows.map((c) =>
          ids.includes(c.id) ? { ...c, state: "running", status: "live", badge: "Running" } : c,
        ),
      );
      setFilter("all");
    } else if (mode() === "new" || mode() === "view") {
      if (!value) return;
      if (mode() === "new") {
        const member = agent() === "all" ? person : (owner() ?? person);
        update((rows) => [
          {
            id: crypto.randomUUID(),
            title: value,
            state: column(),
            priority: "normal",
            owner: member,
            session: member.name,
            status: "idle",
            labels: [],
            time: "just now",
          },
          ...rows,
        ]);
      } else
        update((rows) =>
          rows.map((c) => (c.id === task()?.id ? { ...c, title: value, state: column() } : c)),
        );
      if (filter() !== "all") setFilter(column());
      search("");
    }
    close();
  }
  const cardTitle = () =>
    mode() === "new"
      ? "New card"
      : mode() === "board"
        ? "New board"
        : mode() === "filters"
          ? "Filters"
          : mode() === "session"
            ? (task()?.session ?? "Session")
            : mode() === "dispatch"
              ? "Start agents"
              : (task()?.title ?? "Card");
  const dropdown = () => (
    <AgentPicker
      variant="compact"
      label="Filter by agent"
      menuLabel="Filter by agent"
      value={agent()}
      agents={members}
      onChange={select}
    />
  );
  const statusOptions = [{ id: "all", title: "All" }, ...groups];
  const chosen = () =>
    filter() === "all" ? "All work" : groups.find((x) => x.id === filter())?.title;
  const heading = () => (
    <header class="workboard-heading">
      <div class="workboard-heading__identity">
        <div class="page-title workboard-page-title">
          <Show when={boards().length > 1} fallback={<span>{board().name}</span>}>
            <SettingsSelect
              aria-label="Board"
              value={active()}
              options={boards().map((b) => ({ label: b.name, value: b.id }))}
              onChange={(e) => {
                go(e.currentTarget.value);
                clear();
              }}
            />
          </Show>
        </div>
      </div>
      <div class="workboard-heading__actions settings-section__actions">
        <Show when={!readonly}>
          <button
            class="btn workboard-new-board"
            type="button"
            onClick={() => {
              edit("");
              open("board");
            }}
          >
            <Icon name="plus" />
            New board
          </button>
        </Show>
        <span class="workboard-refresh-control">
          <button
            type="button"
            class="btn btn--icon btn--ghost workboard-refresh"
            aria-label="Refresh"
            disabled={busy()}
            onClick={() => {
              refresh(true);
              setTimeout(() => refresh(false), 420);
            }}
          >
            <Icon name={busy() ? "loaderCircle" : "refresh"} />
          </button>
        </span>
        <Show when={!readonly}>
          <button
            type="button"
            class="btn workboard-dispatch"
            aria-label="Start agents"
            disabled={!ready().length}
            onClick={() => open("dispatch")}
          >
            <Icon name="play" />
            <span class="workboard-action-label">Start agents</span>
          </button>
          <button
            type="button"
            class="btn primary workboard-create"
            aria-label="New card"
            onClick={() => start(list()[0]?.id ?? "todo")}
          >
            <Icon name="plus" />
            <span class="workboard-action-label">New card</span>
            <span class="workboard-create__short-label">New</span>
          </button>
        </Show>
      </div>
    </header>
  );
  const toolbar = () => (
    <div class="workboard-toolbar">
      <div class="workboard-toolbar__filters">
        <div class="workboard-toolbar__navigation">
          <div class="workboard-status-tabs" role="group" aria-label="Status">
            <For each={statusOptions}>
              {(g) => (
                <button
                  type="button"
                  aria-pressed={filter() === g.id ? "true" : "false"}
                  onClick={() => setFilter(g.id)}
                >
                  {g.title}
                </button>
              )}
            </For>
          </div>
          <Menu
            id="workboard-mobile"
            class="workboard-mobile-status"
            label={"Status: " + chosen()}
            lazy
            triggerClass="btn workboard-mobile-status__trigger"
            placement="bottom-start"
            trigger={
              <>
                <span class="workboard-mobile-status__label">{chosen()}</span>
                <span class="workboard-mobile-status__chevron">
                  <Icon name="chevronDown" />
                </span>
              </>
            }
            items={statusOptions.map((x) => ({
              id: x.id,
              label: x.id === "all" ? "All work" : x.title,
            }))}
            onSelect={(entry) => setFilter(entry.id)}
          />
        </div>
      </div>
      <div class="workboard-toolbar__tools">
        <div class="workboard-search-control">
          <Show
            when={searching()}
            fallback={
              <button
                type="button"
                class="btn btn--icon workboard-search-trigger"
                aria-label="Search cards"
                onClick={() => setSearching(true)}
              >
                <Icon name="search" />
              </button>
            }
          >
            <div class="workboard-search">
              <input
                class="settings-input"
                type="search"
                ref={(el) => requestAnimationFrame(() => el.focus())}
                value={q()}
                aria-label="Search cards"
                placeholder="Search cards"
                onInput={(e) => search(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    search("");
                    setSearching(false);
                  }
                }}
              />
              <IconButton
                class="workboard-search__clear"
                label="Close search"
                icon="x"
                onClick={() => {
                  search("");
                  setSearching(false);
                }}
              />
            </div>
          </Show>
        </div>
        <div class="workboard-agent-filter">
          <div class="workboard-scope">{dropdown()}</div>
        </div>
        <button
          type="button"
          class="btn workboard-filter-trigger"
          aria-label="Filters"
          onClick={() => open("filters")}
        >
          Filters
          <Icon name="listFilter" />
        </button>
      </div>
      <Show when={agent() !== "all"}>
        <div
          class="workboard-active-filters workboard-active-filters--mobile"
          aria-label="Active filters"
        >
          <span class="workboard-filter-chip workboard-filter-chip--mobile">
            <span class="workboard-filter-chip__label">Agent: {owner()?.name}</span>
            <button
              type="button"
              class="workboard-filter-chip__remove"
              aria-label="Clear agent filter"
              onClick={() => select("all")}
            >
              <Icon name="x" />
            </button>
          </span>
        </div>
      </Show>
    </div>
  );
  return (
    <>
      <Workboard
        heading={heading()}
        toolbar={toolbar()}
        empty={
          agent() !== "all" || q() || filter() !== "all" ? (
            <div class="workboard-empty-state" role="status">
              <strong>No cards match this view</strong>
              <span>Try fewer filters or a different search.</span>
              <Show when={!!q() || filter() !== "all"}>
                <Button
                  onClick={() => {
                    search("");
                    setFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              </Show>
            </div>
          ) : undefined
        }
        items={all()}
        groups={list()}
        compact={compact()}
        onInspect={(id) => {
          const card = all().find((x) => x.id === id);
          if (card) start(card.state, card);
        }}
        onOpenSession={(id) => {
          const card = all().find((x) => x.id === id);
          if (card?.linked) {
            inspect(card);
            open("session");
          }
        }}
        onNew={readonly ? undefined : (state) => start(state)}
        onMove={readonly ? undefined : move}
      />
      <Show when={mode()}>
        <Dialog
          title={cardTitle()}
          onClose={close}
          onSubmit={submit}
          actions={
            <>
              <Button onClick={close}>
                {(readonly && mode() === "view") || mode() === "session" ? "Close" : "Cancel"}
              </Button>
              <Show when={mode() !== "session" && (!readonly || mode() === "filters")}>
                <Button
                  kind="primary"
                  type="submit"
                  disabled={mode() !== "dispatch" && mode() !== "filters" && !title().trim()}
                >
                  {mode() === "filters"
                    ? "Done"
                    : mode() === "dispatch"
                      ? "Move to Running"
                      : mode() === "new" || mode() === "board"
                        ? "Create"
                        : "Save"}
                </Button>
              </Show>
            </>
          }
        >
          <Show when={mode() === "session" && task()}>
            {(entry) => (
              <div class="chat">
                <Transcript
                  label={entry().session}
                  direct
                  messages={[
                    { id: "request", mine: true, author: { name: "Riley" }, body: entry().title },
                    {
                      id: "state",
                      author: entry().owner,
                      body: entry().session + " · " + (entry().badge ?? entry().state),
                    },
                  ]}
                />
              </div>
            )}
          </Show>
          <Show when={mode() === "filters"}>
            <SettingsRow
              title="Agent"
              control={
                <SettingsSelect
                  value={agent()}
                  aria-label="Agent"
                  options={members.map((x) => ({ label: x.label, value: x.value }))}
                  onChange={(e) => select(e.currentTarget.value)}
                />
              }
            />
            <SettingsToggleRow
              title="Compact"
              checked={compact()}
              onChange={(value) => {
                toggle(value);
              }}
            />
            <Button size="sm" onClick={clear}>
              Clear filters
            </Button>
          </Show>
          <Show when={mode() === "dispatch"}>
            <p>This preview moves up to three ready cards. No agents will run.</p>
            <For each={ready().slice(0, 3)}>
              {(entry) => <SettingsRow title={entry.title} description={entry.session} />}
            </For>
          </Show>
          <Show when={mode() === "new" || mode() === "board" || mode() === "view"}>
            <Field
              label={mode() === "board" ? "Name" : "Title"}
              disabled={readonly}
              value={title()}
              onInput={(e) => edit(e.currentTarget.value)}
            />
            <Show when={mode() !== "board"}>
              <SettingsRow
                title="Status"
                control={
                  <SettingsSelect
                    value={column()}
                    aria-label="Status"
                    options={sorting()}
                    disabled={readonly}
                    onChange={(e) => setColumn(e.currentTarget.value)}
                  />
                }
              />
              <Show when={mode() === "view"}>
                <SettingsRow
                  title={task()?.session ?? ""}
                  description={task()?.labels.join(" · ")}
                />
              </Show>
            </Show>
          </Show>
        </Dialog>
      </Show>
    </>
  );
}
