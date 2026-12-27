import type { JSX } from "@solidjs/web";
import { For, Show, createMemo } from "solid-js";
import { Icon, type IconName } from "../components/solid/icon.tsx";
import { Tooltip } from "../components/solid/tooltip.tsx";
export type PageItem = {
  id: string;
  title: string;
  icon: IconName;
  count?: number;
  group?: string;
};
export function NavList(p: {
  label: string;
  items: PageItem[];
  active: string;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  const groups = createMemo(() => Array.from(new Set(p.items.map((x) => x.group ?? ""))));
  return (
    <Show
      when={!p.compact}
      fallback={
        <div class="sidebar-rail__views" role="group" aria-label={p.label}>
          <For each={p.items}>
            {(item) => (
              <Tooltip content={item.title} placement="right">
                <button
                  type="button"
                  class="sidebar-rail__button"
                  data-navigation-view={item.id}
                  aria-label={item.title}
                  aria-pressed={p.active === item.id ? "true" : "false"}
                  onClick={() => p.onSelect(item.id)}
                >
                  <Icon name={item.icon} filled={p.active === item.id} />
                </button>
              </Tooltip>
            )}
          </For>
        </div>
      }
    >
      <nav class="settings-sidebar__nav" aria-label={p.label}>
        <For
          each={groups()}
          fallback={
            <div class="settings-sidebar__empty" role="status">
              No results
            </div>
          }
        >
          {(group) => (
            <div class="settings-sidebar__group">
              <Show when={group}>
                <div class="settings-sidebar__group-label">{group}</div>
              </Show>
              <For each={p.items.filter((x) => (x.group ?? "") === group)}>
                {(item) => (
                  <a
                    href={"#" + item.id}
                    class={[
                      "settings-sidebar__item",
                      { "settings-sidebar__item--active": item.id === p.active },
                    ]}
                    aria-label={item.title}
                    aria-current={p.active === item.id ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      p.onSelect(item.id);
                    }}
                  >
                    <span class="settings-sidebar__item-icon" aria-hidden="true">
                      <Icon name={item.icon} />
                    </span>

                    <span class="settings-sidebar__item-label">{item.title}</span>
                    <Show when={item.count}>
                      <span class="settings-count">{item.count}</span>
                    </Show>
                  </a>
                )}
              </For>
            </div>
          )}
        </For>
      </nav>
    </Show>
  );
}
export function PanelHeader(p: {
  title: string;
  description?: string;
  actions?: JSX.Element;
  icon?: IconName;
}) {
  return (
    <header class="rail-header">
      <Show when={p.icon}>{(ic) => <Icon name={ic()} />}</Show>
      <span class="rail-header__title" title={p.title}>
        {p.title}
        <Show when={p.description}>
          <span class="sr-only"> · {p.description}</span>
        </Show>
      </span>
      <Show when={p.actions}>
        {(actions) => <div class="rail-header__actions">{actions()}</div>}
      </Show>
    </header>
  );
}
