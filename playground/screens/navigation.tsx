import baseline from "../baseline.json";
import { For, Show, createMemo, createSignal, onSettled } from "solid-js";
import {
  AgentAvatar,
  AgentPicker,
  IconButton,
  Icon,
  NavList,
  Menu,
  type Session,
} from "@openclaw/carapace";
import { makers, roster } from "../roster.ts";
import { destinations } from "./destinations.ts";
import type { Workspace } from "./workspace.ts";

const mainLinks = () => [
  { id: "sessions", label: "Sessions", icon: <Icon name="sessions" /> },
  { id: "chat", label: "Chat", icon: <Icon name="messageSquare" /> },
  { id: "labs", label: "Settings · Labs", icon: <Icon name="flaskConical" /> },
];
function Rail(p: { app: Workspace }) {
  const app = p.app;
  const active = () => (app.screen() === "labs" ? "labs" : "sessions");
  const count = () => app.hub.list().filter((x) => x.failed && !x.archived).length;
  const agent = () => roster.find((x) => x.value === app.hub.agent())?.person ?? roster[3].person;
  const go = (id: string) => {
    if (id === "sessions" || id === "chat" || id === "labs") app.switchPage(id);
  };
  return (
    <nav class="sidebar-rail" aria-label="Pages">
      <button
        type="button"
        class="screen-agent"
        aria-label="Switch agent"
        onClick={() => app.present("agent")}
      >
        <AgentAvatar person={agent()} decorative />
      </button>
      <NavList
        compact
        items={[
          { id: "sessions", title: "Sessions", icon: "sessions" },
          { id: "people", title: "People", icon: "users" },
        ]}
        label="Primary"
        active={active()}
        onSelect={(id) => (id === "people" ? app.present("people") : go(id))}
      />
      <Menu
        id="screen-more"
        label="More pages"
        trigger={<Icon name="moreHorizontal" />}
        placement="bottom-start"
        triggerClass="sidebar-rail__button"
        items={mainLinks()}
        onSelect={(x) => go(x.id)}
      />
      <div class="sidebar-rail__pins" />
      <div class="sidebar-rail__bottom">
        <IconButton
          class="sidebar-rail__button"
          icon="search"
          label="Search chats"
          onClick={app.search}
        />
        <IconButton
          class="sidebar-rail__button"
          icon="home"
          label="All sessions"
          onClick={() => {
            app.hub.selectTab("Sessions");
            app.switchPage("sessions");
          }}
        />
        <button
          type="button"
          class="sidebar-rail__button sidebar-issues-button"
          aria-label="Notifications"
          onClick={() => app.present("notifications")}
        >
          <Icon name="inbox" />
          <Show when={count()}>
            <span class="sidebar-issues-button__count" aria-hidden="true">
              {count()}
            </span>
          </Show>
        </button>
        <button
          type="button"
          class="screen-profile"
          aria-label="Settings"
          aria-pressed={app.screen() === "labs" ? "true" : "false"}
          onClick={() => app.switchPage("labs")}
        >
          R
        </button>
      </div>
    </nav>
  );
}

function SettingPages(p: { app: Workspace }) {
  const app = p.app;
  const [query, update] = createSignal("");
  const options = createMemo(() =>
    destinations.filter((item) => item.title.toLowerCase().includes(query().trim().toLowerCase())),
  );
  const groups = () => Array.from(new Set(options().map((item) => item.group)));
  return (
    <section class="settings-sidebar" aria-label="Settings">
      <header class="settings-sidebar__header">
        <IconButton
          icon="arrowLeft"
          label="Back to sessions"
          class="settings-sidebar__back"
          onClick={() => app.switchPage("sessions")}
        />
        <h1 class="settings-sidebar__title">Settings</h1>
        <div class="settings-sidebar__agent settings-sidebar__agent--header">
          <AgentPicker
            agents={roster.slice(1)}
            value={app.hub.agent() === "all" ? "main" : app.hub.agent()}
            label="Agent"
            menuLabel="Agent"
            onChange={app.settingsAgent}
          />
        </div>
      </header>
      <div class="settings-sidebar__search" role="search">
        <span class="settings-sidebar__search-icon" aria-hidden="true">
          <Icon name="search" />
        </span>
        <input
          class="settings-sidebar__search-input"
          type="search"
          value={query()}
          placeholder="Search"
          aria-label="Search settings"
          onInput={(e) => update(e.currentTarget.value)}
        />
      </div>
      <nav class="settings-sidebar__nav" aria-label="Settings sections">
        <For
          each={groups()}
          fallback={
            <span class="settings-sidebar__empty" role="status">
              No results
            </span>
          }
        >
          {(group) => (
            <div class="settings-sidebar__group">
              <Show when={group}>
                <div class="settings-sidebar__group-label">{group}</div>
              </Show>
              <For each={options().filter((x) => x.group === group)}>
                {(item) => (
                  <button
                    class={[
                      "settings-sidebar__item",
                      { "settings-sidebar__item--active": item.id === "labs" },
                    ]}
                    type="button"
                    disabled={item.id !== "labs"}
                    aria-current={item.id === "labs" ? "page" : undefined}
                    title={item.id === "labs" ? undefined : "Outside this three-screen preview"}
                    onClick={() => {
                      app.dismiss();
                      document.querySelector(".screen-labs")?.scrollIntoView();
                    }}
                  >
                    <span class="settings-sidebar__item-icon" aria-hidden="true">
                      <Icon name={item.icon} />
                    </span>
                    <span class="settings-sidebar__item-label">{item.title}</span>
                  </button>
                )}
              </For>
            </div>
          )}
        </For>
      </nav>
      <div class="settings-sidebar__footer">OpenClaw · {baseline.version}</div>
    </section>
  );
}

function SessionGroup(p: { label: string; list: Session[]; app: Workspace }) {
  const [expanded, set] = createSignal(true);
  return (
    <Show when={p.list.length}>
      <section class="screen-sidebar-group">
        <button
          type="button"
          class="screen-group-label"
          aria-expanded={expanded() ? "true" : "false"}
          onClick={() => set(!expanded())}
        >
          <Icon name={expanded() ? "chevronDown" : "chevronRight"} />
          {p.label}
        </button>
        <Show when={expanded()}>
          <For each={p.list} keyed={(s) => s.id}>
            {(s) => (
              <button
                type="button"
                title={s().title}
                class="screen-recent"
                aria-current={
                  p.app.screen() === "chat" && p.app.current().id === s().id ? "page" : undefined
                }
                onClick={() => p.app.open(s())}
              >
                <span class="screen-recent-avatar">
                  <AgentAvatar person={s().creator ?? s().owner} decorative />
                  <Show when={s().unread}>
                    <i />
                  </Show>
                </span>
                <span class="screen-recent-text">
                  <span>{s().title}</span>
                  <Show when={s().detail?.includes(" via ")}>
                    <small>{s().detail?.split(" via ").at(-1)}</small>
                  </Show>
                </span>
              </button>
            )}
          </For>
        </Show>
      </section>
    </Show>
  );
}
function Recents(p: { app: Workspace; mobile: boolean }) {
  const app = p.app;
  const [owner, choose] = createSignal("");
  const [unread, filter] = createSignal(false);
  const list = createMemo(() =>
    app.hub
      .list()
      .filter(
        (s) => !s.archived && (!owner() || s.creator?.name === owner()) && (!unread() || s.unread),
      ),
  );
  const grouped = createMemo(() => {
    const pinned = app.hub.pinned();
    const partitions = new Map<string, Session[]>([["Pinned", []]]);
    for (const s of list()) {
      const key = pinned.includes(s.id) ? "Pinned" : s.detail?.split(" · ")[0] || "Recent";
      partitions.set(key, [...(partitions.get(key) ?? []), s]);
    }
    return [...partitions];
  });
  return (
    <aside class="screen-recents" aria-label="Session sidebar">
      <header class="screen-recent-head">
        <Menu
          id="screen-owners"
          label="Filter by owner"
          placement="bottom-start"
          triggerClass="screen-owners"
          trigger={
            <>
              {owner() || "All owners"}
              <Icon name="chevronDown" />
            </>
          }
          items={["", ...makers.map((person) => person.name)].map((name) => ({
            id: name || "all",
            label: name || "All owners",
            type: "radio" as const,
            checked: name === owner(),
          }))}
          onSelect={(item) => choose(item.id === "all" ? "" : item.id)}
        />
        <IconButton
          label="Unread sessions only"
          size={28}
          icon="listFilter"
          pressed={unread()}
          onClick={() => filter(!unread())}
        />
        <IconButton
          size={28}
          icon="panelLeftOpen"
          label="Collapse sidebar"
          onClick={() => (p.mobile ? app.dismiss() : app.collapse(true))}
        />
        <IconButton
          size={28}
          class="screen-add"
          label="Start new chat"
          icon="plus"
          onClick={app.newChat}
        />
      </header>
      <div class="screen-recent-items">
        <Show
          when={list().length}
          fallback={
            <p class="settings-sidebar__empty" role="status">
              No sessions
            </p>
          }
        >
          <For each={grouped()} keyed={(g) => g[0]}>
            {(group) => <SessionGroup app={app} label={group()[0]} list={group()[1]} />}
          </For>
        </Show>
      </div>
    </aside>
  );
}
function SideContent(p: { app: Workspace; mobile: boolean }) {
  return (
    <div class="screen-side">
      <Rail app={p.app} />
      <Show when={p.mobile || !p.app.compact()}>
        <Show when={p.app.screen() !== "labs"} fallback={<SettingPages app={p.app} />}>
          <Recents app={p.app} mobile={p.mobile} />
        </Show>
      </Show>
    </div>
  );
}
export function Navigation(p: { app: Workspace; mobile: boolean }) {
  function Drawer() {
    let dialog!: HTMLDialogElement;
    onSettled(() => {
      dialog.showModal();
      return () => dialog.close();
    });
    return (
      <dialog
        ref={(el) => (dialog = el)}
        class="screen-drawer"
        aria-label="Navigation"
        onCancel={p.app.dismiss}
        onClick={(e) => {
          if (e.target === e.currentTarget) p.app.dismiss();
        }}
      >
        <SideContent app={p.app} mobile />
        <button type="button" class="screen-dismiss" onClick={p.app.dismiss}>
          Close navigation
        </button>
      </dialog>
    );
  }
  return (
    <Show
      when={!p.mobile}
      fallback={
        <Show when={p.app.layer() === "navigation"}>
          <Drawer />
        </Show>
      }
    >
      <SideContent app={p.app} mobile={false} />
    </Show>
  );
}
