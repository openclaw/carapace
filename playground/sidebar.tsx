import { Show, createSignal } from "solid-js";
import {
  AgentPicker,
  Icon,
  IconButton,
  NavList,
  Button,
  Popover,
  createPhoneSheetLayout,
} from "@openclaw/carapace";
import { roster } from "./roster.ts";
import type { Scenario } from "./scenario.ts";

import { destinations } from "./screens/destinations.ts";
export function SidebarExample(p: { s: Scenario }) {
  const [active, select] = createSignal("appearance");
  const [term, search] = createSignal("");
  const [agent, setAgent] = createSignal("main");
  const [small, collapse] = createSignal(p.s.state !== 0);
  const [view, setView] = createSignal("sessions");
  const [count, updateCount] = createSignal(p.s.state === 2 ? 1 : 0);
  const phone = createPhoneSheetLayout();
  const [message, show] = createSignal("");
  const change = (next: string) => {
    setView(next);
    show(next === "sessions" ? "Sessions" : "People");
  };
  return (
    <Show
      when={!small()}
      fallback={
        <div
          class={["sidebar--rail", { "shell--mobile-nav": phone() || window.innerWidth <= 900 }]}
        >
          <nav class="sidebar-rail" aria-label="Pages">
            <NavList
              compact
              label="Pages"
              active={view()}
              items={[
                { id: "sessions", title: "Sessions", icon: "sessions" },
                { id: "online", title: "People", icon: "users" },
              ]}
              onSelect={change}
            />
            <button
              type="button"
              class="sidebar-rail__button"
              aria-label="Expand sidebar"
              onClick={() => collapse(false)}
            >
              <Icon name="chevronRight" />
            </button>
            <Popover
              id="inbox"
              label="Notifications"
              placement="bottom-end"
              triggerAriaLabel={count() ? "1 notification" : "Notifications"}
              triggerClass="sidebar-issues-button"
              trigger={
                <>
                  <span class="sidebar-issues-button__icon" aria-hidden="true">
                    <Icon name="inbox" />
                  </span>
                  <Show when={count()}>
                    {" "}
                    <span class="sidebar-issues-button__count" aria-hidden="true">
                      {count()}
                    </span>
                  </Show>
                </>
              }
            >
              <div class="settings-section__help-panel">
                <Show when={count()} fallback={<span role="status">No notifications</span>}>
                  <span>Release notes are ready.</span>
                  <Button size="sm" onClick={() => updateCount(0)}>
                    Dismiss
                  </Button>
                </Show>
              </div>
            </Popover>
          </nav>
          <Show when={message()}>
            <span role="status" class="session-receipt">
              {message()}
            </span>
          </Show>
        </div>
      }
    >
      <aside class="settings-sidebar">
        <header class="settings-sidebar__header">
          <IconButton
            icon="arrowLeft"
            label="Collapse sidebar"
            class="settings-sidebar__back"
            onClick={() => collapse((v) => !v)}
          />
          <Show when={!small()}>
            <h1 class="settings-sidebar__title">Settings</h1>
            <div class="settings-sidebar__agent settings-sidebar__agent--header">
              <AgentPicker
                agents={roster.slice(1)}
                value={agent()}
                label="Agent"
                menuLabel="Agent"
                onChange={setAgent}
              />
            </div>
          </Show>
        </header>
        <Show when={!small()}>
          <div class="settings-sidebar__search" role="search">
            <span class="settings-sidebar__search-icon" aria-hidden="true">
              <Icon name="search" />
            </span>
            <input
              type="search"
              class="settings-sidebar__search-input"
              value={term()}
              aria-label="Search settings"
              placeholder="Search"
              onInput={(e) => search(e.currentTarget.value)}
            />
          </div>
        </Show>
        <NavList
          label="Settings sections"
          active={active()}
          onSelect={select}
          items={destinations
            .filter((i) => i.title.toLowerCase().includes(term().toLowerCase()))
            .map((i) => ({ ...i, count: p.s.state === 2 ? i.count : undefined }))}
        />
      </aside>
    </Show>
  );
}
