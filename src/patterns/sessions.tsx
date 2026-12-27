import { SubagentAvatarBadge } from "../components/chat-subagent-badge.tsx";
import { activateMenuShortcut } from "../components/menu-shortcut-activation.ts";
import { handleContextMenuEvent } from "../lib/context-menu.ts";
import { listen } from "../lib/reactive/listener.ts";
import { For, Show, createSignal, createUniqueId, onCleanup, onSettled } from "solid-js";
import type { JSX } from "@solidjs/web";
import { AgentAvatar } from "../components/agent-avatar.tsx";
import type { Person } from "../components/controls.tsx";
import { Icon, type IconName } from "../components/solid/icon.tsx";
import { IconButton, iconButtonClass } from "../components/solid/icon-button.tsx";
import { Checkbox } from "../components/solid/checkbox.tsx";
import { Menu, type MenuHandle, type MenuEntry } from "../components/solid/menu.tsx";
import { Kbd } from "../components/solid/kbd.tsx";
import { Tabs } from "../components/solid/tabs.tsx";

export type Session = {
  id: string;
  title: string;
  detail?: string;
  owner: Person;
  creator?: Person & { hue?: number };
  time: string;
  active?: boolean;
  unread?: boolean;
  viewerUnread?: boolean;
  archived?: boolean;
  failed?: boolean;
  branch?: string;
  children?: Session[];
};

export function HubHeader(p: {
  title: string;
  active: string;
  onSelect: (value: string) => void;
  actions?: JSX.Element;
  items?: string[];
  label?: string;
}) {
  return (
    <section class="content-header content-header--stacked content-header--settings content-header--page hub-page-header hub-page-header--stacked sessions-hub-header">
      <div class="hub-page-header__title">
        <h1 class="page-title">{p.title}</h1>
        <div class="page-subtitle" />
      </div>
      <div class="hub-page-header__tabs">
        <Tabs
          ariaLabel={p.label ?? "Session sections"}
          class="hub-tabs hub-tabs--primary sessions-hub-tabs"
          active={p.active}
          items={(p.items ?? ["Sessions", "Projects", "Worktrees"]).map((label) => ({
            label,
            value: label,
            className: "hub-tab",
          }))}
          activation="manual"
          onSelect={(v) => p.onSelect(v)}
        />
      </div>
      <div class="hub-page-header__actions">{p.actions}</div>
    </section>
  );
}

export function SessionSearch(p: { value: string; onInput: (v: string) => void; label?: string }) {
  let input!: HTMLInputElement;
  const clear = () => {
    p.onInput("");
    input.focus();
  };
  return (
    <div class="sessions-search">
      <span class="sessions-search__icon" aria-hidden="true">
        <Icon name="search" />
      </span>
      <input
        ref={(el) => (input = el)}
        type="search"
        class="sessions-search__input"
        aria-label={p.label ?? "Search sessions…"}
        placeholder={p.label ?? "Search sessions…"}
        value={p.value}
        onInput={(e) => p.onInput(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && p.value) {
            e.preventDefault();
            e.stopPropagation();
            clear();
          }
        }}
      />
      <Show when={p.value}>
        <IconButton
          label="Clear search"
          class="sessions-search__clear"
          size={28}
          icon="x"
          onClick={clear}
        />
      </Show>
    </div>
  );
}

export function SessionToolbar(p: {
  phone?: boolean;
  query: string;
  onQuery: (s: string) => void;
  state: string;
  onState: (s: string) => void;
  onSelect: () => void;
  onNew: () => void;
  filters: JSX.Element;
  onSearch: () => void;
}) {
  return (
    <div class="sessions-controls" role="toolbar" aria-label="Session filters">
      <SessionSearch value={p.query} onInput={p.onQuery} />
      <form
        class="sessions-transcript-search__form"
        role="search"
        aria-label="Search chats"
        onSubmit={(e) => e.preventDefault()}
      >
        <IconButton
          size={32}
          class="sessions-toolbar__icon sessions-transcript-search__trigger"
          icon={p.phone ? "textSearch" : "search"}
          label="Search chats"
          onClick={() => p.onSearch()}
        />
      </form>
      <div class="sessions-state" role="group" aria-label="Session state">
        <For each={["Active", "Archived", "All"]}>
          {(label) => (
            <button
              type="button"
              class="sessions-state__option"
              aria-pressed={p.state === label ? "true" : "false"}
              onClick={() => p.onState(label)}
            >
              {label}
            </button>
          )}
        </For>
      </div>
      <span class="sessions-controls__fill" />
      {p.filters}
      <Show
        when={!p.phone}
        fallback={
          <IconButton
            label="Select"
            size={32}
            class="sessions-select sessions-select--icon"
            icon="listChecks"
            onClick={() => p.onSelect()}
          />
        }
      >
        <button
          type="button"
          class="btn btn--ghost sessions-select"
          aria-label="Select"
          onClick={() => p.onSelect()}
        >
          <Icon name="listChecks" class="sessions-select__icon" />
          <span class="sessions-select__label">Select</span>
        </button>
      </Show>
      <a
        href="#new"
        class="btn primary sessions-new-session"
        aria-label="New session"
        onClick={(e) => {
          e.preventDefault();
          p.onNew();
        }}
      >
        <Icon name="plus" />
        <span>New session</span>
      </a>
    </div>
  );
}

export type SessionAction = {
  id: string;
  label: string;
  icon: IconName;
  key?: string;
  disabled?: boolean;
  danger?: boolean;
  children?: SessionAction[];
};
export function sessionMenuItems(actions: readonly (SessionAction | "separator")[]): MenuEntry[] {
  return actions.map((a, i) =>
    a === "separator"
      ? {
          kind: "content",
          id: "divider-" + i,
          content: <div class="session-menu__separator" role="separator" />,
        }
      : {
          id: a.id,
          label: a.label,
          disabled: a.disabled,
          class: [
            "session-menu__item",
            {
              "session-menu__item--destructive": a.danger,
              "session-menu__advanced": a.id === "advanced",
            },
          ],
          attributes: {
            "data-shortcut": a.key?.toLowerCase(),
            "aria-keyshortcuts": a.key?.toUpperCase(),
          },
          icon: (
            <span class="session-menu__icon" aria-hidden="true">
              <Icon name={a.icon} />
            </span>
          ),
          content: a.children ? undefined : <span class="session-menu__text">{a.label}</span>,
          labelClass: a.children ? "session-menu__text" : undefined,
          details: a.key ? (
            <span class="session-menu__shortcut" aria-hidden="true">
              <Kbd keys={a.key.toUpperCase()} inline />
            </span>
          ) : undefined,
          variant: a.danger ? "danger" : undefined,
          children: a.children ? sessionMenuItems(a.children) : undefined,
        },
  );
}

export function SessionLead(p: { item: Session }) {
  return (
    <span class={["session-row__lead", { "session-row__lead--creator": !!p.item.creator }]}>
      <Show when={p.item.creator}>
        {(person) => (
          <openclaw-session-owner-chip>
            <span
              class="session-owner-chip session-owner-chip--row"
              style={{ "--owner-hue": String(person().hue ?? 263) }}
              role="img"
              aria-label={"Created by " + person().name}
              title={"Created by " + person().name}
            >
              <Show
                when={person().image}
                fallback={
                  <span class="session-owner-chip__initials">
                    {person().initials ?? person().name[0]}
                  </span>
                }
              >
                {(src) => (
                  <span class="viewer-avatar viewer-avatar--profile">
                    <img class="viewer-avatar__image" src={src()} alt="" />
                  </span>
                )}
              </Show>
            </span>
          </openclaw-session-owner-chip>
        )}
      </Show>
      <AgentAvatar person={p.item.owner} class="session-row__agent" />
    </span>
  );
}

type ListControls = {
  compact?: boolean;
  onOpen: (s: Session) => void;
  actions?: (s: Session) => MenuEntry[];
  onAction?: (s: Session, k: string) => void;
  onArchive?: (s: Session) => void;
  archiveDisabled?: boolean;
  selected?: ReadonlySet<string>;
  onToggle?: (s: Session) => void;
  initialMenu?: string;
};

function RowState(p: { item: Session }) {
  return (
    <span class="session-row__state">
      <Show
        when={p.item.active}
        fallback={
          <Show
            when={p.item.failed}
            fallback={<span class="session-row__time">{p.item.time}</span>}
          >
            <span class="session-row__error" role="img" aria-label="Failed">
              <Icon name="circleAlert" />
            </span>
          </Show>
        }
      >
        <span class="session-row__spinner" aria-label="Running" role="img" />
      </Show>
    </span>
  );
}
function CompactRow(p: { item: Session; onOpen: (s: Session) => void }) {
  return (
    <div class="session-subagent" role="listitem">
      <span class="session-row__lead">
        <SubagentAvatarBadge sessionKey={p.item.id} />
      </span>
      <a
        class="session-row__main"
        aria-label={p.item.title}
        href={"#" + encodeURIComponent(p.item.id)}
        onClick={(e) => {
          e.preventDefault();
          p.onOpen(p.item);
        }}
      >
        <span class="session-row__title" title={p.item.title}>
          {p.item.title}
        </span>
        <Show when={p.item.detail}>
          <span class="session-row__facts">
            <span class="session-row__fact">{p.item.detail}</span>
          </span>
        </Show>
      </a>
      <span class="session-row__end">
        <RowState item={p.item} />
      </span>
    </div>
  );
}
function SessionRow(p: { item: Session; controls: ListControls }) {
  const id = createUniqueId();
  const [menu, toggle] = createSignal(false);
  const [expanded, expand] = createSignal(Boolean(p.controls.compact && p.item.children?.length));
  let handle: MenuHandle | undefined;
  let stopShortcut: (() => void) | undefined;
  function openContext(event: MouseEvent | KeyboardEvent) {
    if (!handle || p.controls.selected || !p.controls.actions || menu()) return;
    handleContextMenuEvent(event, handle.overlay.trigger ?? null, () => handle?.open());
  }
  onCleanup(() => stopShortcut?.());
  onSettled(() => {
    if (p.controls.initialMenu !== p.item.id) return;
    const frame = requestAnimationFrame(() => handle?.open());
    return () => cancelAnimationFrame(frame);
  });
  return (
    <div
      class={[
        "session-row-item",
        {
          "session-row-item--with-subagents": !!p.item.children?.length,
          "session-row-item--subagents-open": expanded() && !!p.item.children?.length,
        },
      ]}
      role="listitem"
    >
      <div
        onContextMenu={openContext}
        class={[
          "session-row",
          {
            "session-row--menu-open": menu(),
            "session-row--unread": p.item.viewerUnread ?? p.item.unread,
            "session-row--selecting": !!p.controls.selected,
            "session-row--selected": p.controls.selected?.has(p.item.id),
            "session-row--archived": p.item.archived,
          },
        ]}
      >
        <Show when={p.controls.selected} fallback={<SessionLead item={p.item} />}>
          {(ids) => (
            <span class="session-row__lead">
              <Checkbox
                aria-label={"Select " + p.item.title}
                checked={ids().has(p.item.id)}
                onChange={() => p.controls.onToggle?.(p.item)}
              />
            </span>
          )}
        </Show>
        <a
          class="session-row__main"
          onKeyDown={(event) => {
            if (p.controls.selected && event.key === " ") {
              event.preventDefault();
              p.controls.onToggle?.(p.item);
              return;
            }
            openContext(event);
          }}
          href={"#" + encodeURIComponent(p.item.id)}
          aria-label={p.item.title}
          onClick={(event) => {
            event.preventDefault();
            if (p.controls.selected) p.controls.onToggle?.(p.item);
            else p.controls.onOpen(p.item);
          }}
        >
          <span class="session-row__title" title={p.item.title}>
            {p.item.title}
          </span>
          <Show when={p.item.detail || p.item.branch}>
            <span class="session-row__facts">
              <For each={p.item.detail?.split(" · ") ?? []}>
                {(part) => <span class="session-row__fact">{part}</span>}
              </For>
              <Show when={p.item.branch}>
                <span class="session-row__fact session-row__fact--mono">
                  <Icon name="gitBranch" />
                  {p.item.branch}
                </span>
              </Show>
            </span>
          </Show>
        </a>
        <span class="session-row__end">
          <RowState item={p.item} />
          <Show when={!p.controls.selected && (p.controls.actions || p.controls.onArchive)}>
            <span class="session-row__actions">
              <Show when={p.controls.onArchive}>
                <IconButton
                  label={(p.item.archived ? "Restore: " : "Archive: ") + p.item.title}
                  tooltip={p.item.archived ? "Restore" : "Archive"}
                  size={28}
                  glyph="row"
                  class="session-row__archive"
                  disabled={p.controls.archiveDisabled}
                  icon={p.item.archived ? "archiveRestore" : "archive"}
                  onClick={() => p.controls.onArchive?.(p.item)}
                />
              </Show>

              <Show when={p.controls.actions}>
                <Menu
                  lazy
                  id={id}
                  label={"Open session menu: " + p.item.title}
                  placement="bottom-end"
                  class="session-menu"
                  panelClass="session-menu__panel"
                  items={p.controls.actions?.(p.item) ?? []}
                  onOpenChange={toggle}
                  triggerClass={[
                    iconButtonClass({ size: 28, glyph: "row" }),
                    "session-row-menu-trigger",
                  ]}
                  trigger={<Icon name="moreHorizontal" />}
                  ref={(m) => {
                    handle = m;
                    stopShortcut?.();
                    stopShortcut = listen(
                      m.overlay.surface,
                      "keydown",
                      (e) => activateMenuShortcut(m.overlay.surface, e),
                      true,
                    );
                  }}
                  onSelect={(item) => p.controls.onAction?.(p.item, item.id)}
                />
              </Show>
            </span>
          </Show>
        </span>
      </div>
      <Show when={p.item.children?.length}>
        <button
          type="button"
          class="session-subagents-toggle"
          disabled={!!p.controls.selected}
          aria-expanded={expanded() ? "true" : "false"}
          onClick={() => expand((x) => !x)}
        >
          {p.item.children?.length} {p.item.children?.length === 1 ? "subagent" : "subagents"}
          <Icon name={expanded() ? "chevronDown" : "chevronRight"} />
        </button>
        <Show when={expanded() && !p.controls.selected}>
          <div class="session-subagents" role="list">
            <For each={p.item.children}>
              {(child) => <CompactRow item={child} onOpen={p.controls.onOpen} />}
            </For>
          </div>
        </Show>
      </Show>
    </div>
  );
}

export function SessionList(
  p: ListControls & { title: string; items: Session[]; collapsible?: boolean },
) {
  const [open, toggle] = createSignal(true);
  return (
    <section class="session-list__group" aria-label={p.title}>
      <Show
        when={p.collapsible}
        fallback={p.title ? <div class="session-list__heading">{p.title}</div> : undefined}
      >
        <button
          type="button"
          class="session-list__heading session-list__disclosure"
          aria-expanded={open() ? "true" : "false"}
          onClick={() => toggle((v) => !v)}
        >
          {p.title}
          <Icon name={open() ? "chevronDown" : "chevronRight"} />
        </button>
      </Show>
      <Show when={open()}>
        <div class="session-list__rows" role="list">
          <For each={p.items}>{(item) => <SessionRow item={item} controls={p} />}</For>
        </div>
      </Show>
    </section>
  );
}
