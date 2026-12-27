import { FilterFields, activeFilters, filterDefaults, sessionResults } from "./session-filters.tsx";
import { For, Show, createMemo, createSignal, onSettled } from "solid-js";
import {
  AgentPicker,
  Button,
  Dialog,
  Field,
  HubHeader,
  InputDialog,
  Icon,
  IconButton,
  PhoneSheet,
  Popover,
  createPhoneSheetLayout,
  SessionList,
  SessionToolbar,
  SettingsGroup,
  SettingsRow,
  sessionMenuItems,
  type Session,
} from "@openclaw/carapace";
import { hubSessions, makers, roster } from "./roster.ts";
import { longTitle } from "./data.ts";
import { ProjectsExample } from "./projects.tsx";
const groupNames = ["Personal", "Design", "Research", "Operations", "Release"];
function entries(s: Session, pinned: boolean, locked: boolean, canShare: boolean) {
  return sessionMenuItems([
    {
      id: "pin",
      label: pinned ? "Unpin session" : "Pin session",
      key: "p",
      icon: pinned ? "pinOff" : "pin",
    },
    { id: "rename", label: "Rename…", key: "r", icon: "edit", disabled: locked },
    {
      id: "unread",
      disabled: locked,
      label: s.unread ? "Mark as read" : "Mark as unread",
      icon: s.unread ? "eye" : "circle",
      key: "u",
    },
    { id: "copy", label: "Copy link", disabled: !canShare, key: "c", icon: "link" },
    {
      id: "open",
      label: "Open in",
      icon: "externalLink",
      children: [
        { id: "panel", label: "Side panel", icon: "panelsTopLeft" },
        { id: "tab", label: "New tab", disabled: !canShare, icon: "externalLink" },
      ],
    },
    "separator",
    {
      id: "owner",
      label: "Assign to…",
      icon: "users",
      children: makers.map((x) => ({
        disabled: locked,
        id: "owner:" + x.name,
        label: x.name,
        icon: "users",
      })),
    },
    {
      id: "group",
      disabled: locked,
      label: "Move to group",
      icon: "folder",
      children: groupNames.map((x) => ({ id: "group:" + x, label: x, icon: "folder" })),
    },
    {
      id: "archive",
      label: s.archived ? "Restore session" : "Archive session",
      key: "a",
      disabled: locked,
      icon: s.archived ? "archiveRestore" : "archive",
    },
    "separator",
    {
      id: "advanced",
      label: "Advanced",
      icon: "settings",
      children: [
        { id: "fork", label: "Fork session", icon: "gitBranch", disabled: locked },
        { id: "delete", label: "Delete session…", icon: "trash", disabled: locked, danger: true },
      ],
    },
  ]);
}
type Example = { id: number; state: number; long: boolean };
export function createSessionHub(
  seed: Example = { id: 0, state: 0, long: false },
  items?: Session[],
) {
  const { id, state } = seed;
  const menu = id === 19;
  const atEdge = menu && state === 1;
  const [agent, choose] = createSignal("main");
  const [agentFilter, scope] = createSignal(false);
  const [query, search] = createSignal(id === 14 && state === 1 ? "no-match-in-this-list" : "");
  const [status, changeStatus] = createSignal("Active");
  const [group, filter] = createSignal(id === 14 && state === 2 ? "Design" : "");
  const [person, byOwner] = createSignal("");
  const [view, setView] = createSignal(filterDefaults);
  const [active, selectTab] = createSignal(
    id === 43 ? (state === 1 ? "Worktrees" : "Projects") : "Sessions",
  );
  const [pinned, pin] = createSignal(["family", "briefing"]);
  const [list, setList] = createSignal<Session[]>(
    items ??
      (id === 14 && state === 2
        ? [
            ...hubSessions,
            {
              id: "global",
              title: "Planning notes",
              owner: roster[3].person,
              detail: "Design · global",
              time: "2h",
            },
            {
              id: "unknown",
              title: "Shared research",
              owner: roster[2].person,
              detail: "Design · unknown",
              time: "30m",
            },
          ]
        : id === 30 && state === 2
          ? []
          : (atEdge ? hubSessions.slice(-5) : hubSessions).map((s, i) =>
              i === 0 && (seed.long || (id === 30 && state === 3)) ? { ...s, title: longTitle } : s,
            )),
  );
  return {
    agent,
    choose,
    agentFilter,
    scope,
    query,
    search,
    status,
    changeStatus,
    group,
    filter,
    person,
    byOwner,
    view,
    setView,
    active,
    selectTab,
    pinned,
    pin,
    list,
    setList,
  };
}
export type SessionHub = ReturnType<typeof createSessionHub>;
export function SessionScene(p: {
  s?: Example;
  workspace?: {
    hub: SessionHub;
    groupByDate: (item: Session) => string;
    open: (session: Session) => void;
    newChat: () => void;
    link: (session: Session) => string;
    canShare: (session: Session) => boolean;
    search: () => void;
  };
}) {
  const { id, state } = p.s ?? { id: 0, state: 0 };
  const {
    agent,
    choose,
    agentFilter,
    scope,
    query,
    search,
    status,
    changeStatus,
    group,
    filter,
    person,
    byOwner,
    view,
    setView,
    active,
    selectTab,
    pinned,
    pin,
    list,
    setList,
  } = p.workspace?.hub ?? createSessionHub(p.s);
  const phone = createPhoneSheetLayout();
  const menu = id === 19;
  const atEdge = menu && state === 1;
  const picker = id === 28;
  const locked = menu && state === 2;
  const noAgents = picker && state === 2;
  const [menuShown, markShown] = createSignal(menu);
  const [panel, showPanel] = createSignal("");
  const [editing, setEditing] = createSignal<Session>();
  const [details, inspect] = createSignal<Session>();
  const [deleting, remove] = createSignal<Session>();
  const [draft, changeDraft] = createSignal("");
  const [feedback, notify] = createSignal("");
  const [busy, saving] = createSignal(false);
  const [selected, select] = createSignal<Set<string>>();
  const [archived, recover] = createSignal<Session>();
  const available = () =>
    noAgents
      ? []
      : roster.map((x) => ({ ...x, disabled: picker && state === 1 && x.value === "lumen" }));
  const current = () => roster.find((o) => o.value === agent());
  const visible = createMemo(() =>
    list().filter(
      (x) =>
        (!agentFilter() || agent() === "all" || x.owner.name === current()?.label) &&
        (status() === "All" || !!x.archived === (status() === "Archived")) &&
        (!group() || x.detail?.startsWith(group())) &&
        (!person() || x.creator?.name === person()) &&
        [x.title, x.detail, x.branch, x.owner.name]
          .join(" ")
          .toLowerCase()
          .includes(query().toLowerCase().trim()),
    ),
  );
  function updateAgent(value: string) {
    choose(value);
    scope(true);
  }
  const groups = createMemo(() =>
    sessionResults(visible(), view(), pinned(), status() === "Active", p.workspace?.groupByDate),
  );
  const update = (s: Session, delta: Partial<Session>) =>
    setList((rows) => rows.map((item) => (item.id === s.id ? { ...item, ...delta } : item)));
  function archive(s: Session) {
    if (locked) return;
    update(s, { archived: !s.archived });
    recover(s);
    notify(s.archived ? "Session restored" : "Session archived");
  }
  function open(s: Session) {
    if (p.workspace) {
      showPanel("");
      p.workspace.open(s);
      return;
    }
    inspect(s);
    showPanel("Session details");
  }
  const canShare = (s: Session) =>
    p.workspace?.canShare(s) ?? hubSessions.some((seed) => seed.id === s.id);
  function link(s: Session) {
    if (p.workspace) return p.workspace.link(s);
    const url = new URL(location.href);
    url.searchParams.set("session", s.id);
    return url.href;
  }
  function action(s: Session, key: string) {
    markShown(false);
    recover(undefined);
    if (key === "pin") {
      pin((a) => (a.includes(s.id) ? a.filter((x) => x !== s.id) : [...a, s.id]));
      notify(pinned().includes(s.id) ? "Session unpinned" : "Session pinned");
    } else if (key === "archive") archive(s);
    else if (key === "rename") {
      setEditing(s);
      changeDraft(s.title);
      showPanel("Rename session");
    } else if (key === "unread") {
      update(s, { unread: !s.unread, viewerUnread: !s.unread });
      notify(s.unread ? "Marked as read" : "Marked as unread");
    } else if (key === "copy") {
      if (!navigator.clipboard) {
        notify("Copy unavailable");
        return;
      }
      void navigator.clipboard.writeText(link(s)).then(
        () => notify("Link copied"),
        () => notify("Copy unavailable"),
      );
    } else if (key === "panel") {
      inspect(s);
      showPanel("Session details");
    } else if (key === "tab") {
      window.open(link(s), "_blank", "noopener");
    } else if (key === "fork") {
      setList((r) => [
        ...r,
        { ...s, id: "local-" + crypto.randomUUID(), title: s.title + " · Fork" },
      ]);
      notify("Session forked");
    } else if (key === "delete") {
      remove(s);
      showPanel("Delete session");
    } else if (key.startsWith("group:")) {
      const name = key.slice(6);
      const source = s.detail?.split(" · ").slice(1) ?? [];
      update(s, { detail: [name, ...source].join(" · ") });
      notify("Moved to " + name);
    } else if (key.startsWith("owner:")) {
      update(s, { creator: makers.find((m) => m.name === key.slice(6)) });
      notify("Assigned to " + key.slice(6));
    }
  }
  function save() {
    const initial = editing();
    if (!draft().trim() || busy()) return;
    saving(true);
    window.setTimeout(() => {
      if (initial) update(initial, { title: draft().trim() });
      else {
        setList((rows) => [
          {
            id: crypto.randomUUID(),
            title: draft().trim(),
            time: "now",
            owner: current()?.person ?? roster[3].person,
          },
          ...rows,
        ]);
        search("");
        filter("");
        byOwner("");
        changeStatus("Active");
      }
      saving(false);
      showPanel("");
      notify(initial ? "Session renamed" : "Session created");
    }, 180);
  }
  const toggle = (s: Session) =>
    select((prev) => {
      const next = new Set(prev);
      if (next.has(s.id)) next.delete(s.id);
      else next.add(s.id);
      return next;
    });
  function create() {
    if (p.workspace) {
      p.workspace.newChat();
      return;
    }
    setEditing(undefined);
    changeDraft("");
    showPanel("New session");
  }
  function reset() {
    search("");
    filter("");
    byOwner("");
    setView(filterDefaults);
    scope(false);
    choose("main");
    changeStatus("Active");
  }
  const requested = p.workspace ? null : new URLSearchParams(location.search).get("session");
  const shared = hubSessions.find((s) => s.id === requested);
  onSettled(() => {
    if (shared) open(shared);
  });
  const filterCount = () =>
    activeFilters(view()) + Number(Boolean(group())) + Number(Boolean(person()));
  const filterLabel = () => (filterCount() ? "Filters, " + filterCount() + " active" : "Filters");
  const countLabel = () => (
    <Show when={filterCount() > 0}>
      <span class="sessions-filter-popover__count" aria-hidden="true">
        {filterCount()}
      </span>
    </Show>
  );
  function filterFields() {
    return (
      <FilterFields
        phone={phone()}
        agents={available()}
        agent={agent()}
        onAgent={updateAgent}
        groups={groupNames}
        group={group()}
        onGroup={filter}
        owner={person()}
        onOwner={byOwner}
        active={status() === "Active"}
        options={view()}
        change={setView}
        onRefresh={() => {
          setList((rows) => [...rows]);
          notify("Sessions refreshed");
        }}
      />
    );
  }
  const initialFilters = () => (id === 14 && state === 2) || (picker && phone());
  if (picker && state > 0)
    return (
      <div class="agent-scope-control">
        <AgentPicker
          agents={available().map((a) => ({ ...a, person: { ...a.person, image: undefined } }))}
          value={noAgents ? null : agent()}
          label="Agent"
          menuLabel="Agent"
          onChange={updateAgent}
          initialOpen={!noAgents}
        />
      </div>
    );
  const initialMenu = (s: Session) => menuShown() && s.id === (atEdge ? "recent" : "family");
  return (
    <openclaw-sessions-page data-edge={atEdge ? "" : undefined}>
      <Show when={!menu && id !== 20}>
        <Show when={!p.workspace && phone()}>
          <div class="session-mobile-header">
            <IconButton
              class="demo-nav-toggle"
              label="Show sidebar"
              icon="menu"
              onClick={() => showPanel("Session groups")}
            />
            <strong>{active()}</strong>
            <div>
              <IconButton label="New session" icon="messageSquarePlus" onClick={create} />
              <IconButton label="Search" icon="search" onClick={() => showPanel("Search chats")} />
            </div>
          </div>
        </Show>
        <HubHeader
          title="Sessions"
          active={active()}
          onSelect={(v) => selectTab(v)}
          actions={
            <Show when={!phone() && active() === "Sessions"}>
              <div class="agent-scope-control">
                <AgentPicker
                  agents={available()}
                  value={noAgents ? null : agent()}
                  label="Agent"
                  menuLabel="Agent"
                  onChange={updateAgent}
                  initialOpen={picker && !noAgents}
                />
              </div>
            </Show>
          }
        />
      </Show>
      <section class="settings-workspace">
        <div class="settings-workspace__body">
          <div class="settings-page settings-page--wide">
            <Show
              when={active() === "Sessions"}
              fallback={
                <ProjectsExample
                  trees={active() === "Worktrees"}
                  empty={id === 43 && state === 2}
                  long={p.s?.long ?? false}
                />
              }
            >
              <section class="sessions-hub" aria-label="Sessions">
                <Show when={!menu && id !== 20}>
                  <Show
                    when={!selected()}
                    fallback={
                      <div class="sessions-controls">
                        <span role="status">{selected()?.size} selected</span>
                        <span class="sessions-controls__fill" />
                        <Button
                          size="sm"
                          disabled={!selected()?.size}
                          onClick={() => {
                            setList((rows) =>
                              rows.map((row) =>
                                selected()?.has(row.id) ? { ...row, archived: true } : row,
                              ),
                            );
                            select(undefined);
                            notify("Sessions archived");
                          }}
                        >
                          Archive
                        </Button>
                        <Button size="sm" onClick={() => select(undefined)}>
                          Done
                        </Button>
                      </div>
                    }
                  >
                    <SessionToolbar
                      phone={phone()}
                      state={status()}
                      query={query()}
                      onQuery={search}
                      onState={changeStatus}
                      onSelect={() => select(new Set<string>())}
                      onNew={create}
                      onSearch={() =>
                        p.workspace ? p.workspace.search() : showPanel("Search chats")
                      }
                      filters={
                        <Show
                          when={phone()}
                          fallback={
                            <Popover
                              id="filters"
                              label="Filters"
                              placement="bottom-end"
                              triggerClass={[
                                "btn btn--ghost sessions-filter-popover__trigger",
                                { active: filterCount() > 0 },
                              ]}
                              triggerAriaLabel={filterLabel()}
                              class="sessions-filter-popover"
                              trigger={
                                <>
                                  <Icon name="listFilter" />
                                  <span class="sessions-filter-popover__trigger-label">
                                    Filters
                                  </span>
                                  {countLabel()}
                                </>
                              }
                              ref={(handle) => {
                                if (initialFilters()) requestAnimationFrame(() => handle.show());
                              }}
                            >
                              {filterFields()}
                            </Popover>
                          }
                        >
                          <PhoneSheet
                            id="filters"
                            label="Filters"
                            class="sessions-filter-popover"
                            triggerClass={[
                              "oc-icon-button oc-icon-button--32 sessions-filter-popover__trigger",
                              { active: filterCount() > 0 },
                            ]}
                            triggerTitle={filterLabel()}
                            trigger={
                              <>
                                <Icon name="listFilter" />
                                {countLabel()}
                              </>
                            }
                            ref={(handle) => {
                              if (initialFilters()) requestAnimationFrame(() => handle.show());
                            }}
                          >
                            {filterFields()}
                          </PhoneSheet>
                        </Show>
                      }
                    />
                  </Show>
                </Show>
                <Show
                  when={groups().length}
                  fallback={
                    <div class="sessions-empty" role="status" aria-live="polite">
                      <div class="sessions-empty__message">
                        <Icon name={list().length ? "search" : "messageSquare"} />
                        <span>
                          {list().length
                            ? "No sessions match your filters."
                            : status() === "Archived"
                              ? "No archived sessions."
                              : status() === "Active"
                                ? "No active sessions."
                                : "No sessions."}
                        </span>
                      </div>
                      <Show when={list().length}>
                        <Button kind="ghost" onClick={reset}>
                          Clear filters
                        </Button>
                      </Show>
                    </div>
                  }
                >
                  <div class="session-list">
                    <For each={groups()} keyed={(g) => g.label}>
                      {(g) => (
                        <SessionList
                          title={g().label}
                          collapsible={g().label === "Pinned"}
                          items={g().data}
                          initialMenu={g().data.find(initialMenu)?.id}
                          compact={id === 30 && state === 1}
                          onOpen={open}
                          selected={selected()}
                          onToggle={toggle}
                          actions={(s) => entries(s, pinned().includes(s.id), locked, canShare(s))}
                          onArchive={archive}
                          archiveDisabled={locked}
                          onAction={action}
                        />
                      )}
                    </For>
                  </div>
                </Show>
              </section>
            </Show>
          </div>
        </div>
      </section>
      <Show when={feedback()}>
        <div class="session-receipt" role="status">
          {feedback()}
          <Show when={archived()}>
            {(s) => (
              <Button
                size="sm"
                onClick={() => {
                  update(s(), { archived: s().archived });
                  notify("");
                  recover(undefined);
                }}
              >
                Undo
              </Button>
            )}
          </Show>
          <IconButton
            size={28}
            label="Dismiss"
            icon="x"
            onClick={() => {
              notify("");
              recover(undefined);
            }}
          />
        </div>
      </Show>
      <Show when={panel() === "Rename session" || panel() === "New session"}>
        <InputDialog
          title={panel()}
          confirm={panel() === "New session" ? "Create" : "Save"}
          value={draft()}
          onInput={changeDraft}
          saving={busy()}
          onSubmit={save}
          onClose={() => showPanel("")}
        />
      </Show>
      <Show when={panel() !== "Rename session" && panel() !== "New session" && panel()}>
        {(title) => (
          <Dialog title={title()} onClose={() => showPanel("")}>
            <Show when={title() === "Session details"}>
              <SettingsGroup>
                <SettingsRow
                  title={details()?.title}
                  description={details()?.detail}
                  control={details()?.owner.name}
                />
              </SettingsGroup>
            </Show>
            <Show when={title() === "Search chats"}>
              <Field
                autofocus
                label="Search chats"
                value={query()}
                onInput={(e) => search(e.currentTarget.value)}
              />
              <For each={visible()}>
                {(x) => (
                  <Button kind="ghost" onClick={() => open(x)}>
                    {x.title}
                  </Button>
                )}
              </For>
            </Show>
            <Show when={title() === "Session groups"}>
              <For each={groupNames}>
                {(name) => (
                  <Button
                    kind="ghost"
                    onClick={() => {
                      filter(name);
                      showPanel("");
                    }}
                  >
                    {name}
                  </Button>
                )}
              </For>
            </Show>
            <Show when={title() === "Delete session"}>
              <p>{deleting()?.title}</p>
              <div class="cp-actions">
                <Button onClick={() => showPanel("")}>Cancel</Button>
                <Button
                  kind="danger"
                  onClick={() => {
                    setList((a) => a.filter((x) => x.id !== deleting()?.id));
                    showPanel("");
                    notify("Session deleted");
                  }}
                >
                  Delete
                </Button>
              </div>
            </Show>
          </Dialog>
        )}
      </Show>
    </openclaw-sessions-page>
  );
}
