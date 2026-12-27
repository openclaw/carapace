import { For, Show, createMemo, createSignal, createUniqueId, onSettled } from "solid-js";
import { Icon } from "../components/solid/icon.tsx";
import { IconButton } from "../components/solid/icon-button.tsx";
import { Popover, type PopoverHandle } from "../components/solid/popover.tsx";
import type { PickerOption } from "../components/select-picker-types.ts";
export type ModelOption = PickerOption & {
  provider: string;
  providerIcon?: string;
  symbol?: string;
  short?: string;
  context?: string;
  access?: string;
  disabledReason?: string;
};
function Provider(p: { model: ModelOption; trigger?: boolean }) {
  return (
    <Show
      when={p.model.providerIcon}
      fallback={
        <Show when={!p.trigger}>
          <span class="chat-controls__provider-icon provider-brand-icon--fallback">
            {p.model.provider.charAt(0)}
          </span>
        </Show>
      }
    >
      {(src) => (
        <span
          aria-hidden="true"
          class={[
            "provider-brand-icon",
            p.trigger ? "chat-controls__trigger-provider-icon" : "chat-controls__provider-icon",
          ]}
          data-provider-icon={p.model.symbol}
          style={{ "--provider-icon-url": "url(" + JSON.stringify(src()) + ")" }}
        />
      )}
    </Show>
  );
}
export function ModelPicker(p: {
  models: ModelOption[];
  label?: string;
  value: string | null;
  disabled?: boolean;
  initialOpen?: boolean;
  below?: boolean;
  onChange: (v: string) => void;
  onManage?: (provider: string) => void;
  onSetup?: () => void;
}) {
  const id = createUniqueId();
  const current = () => p.models.find((m) => m.value === p.value);
  const [provider, filter] = createSignal(current()?.provider ?? p.models[0]?.provider);
  const [query, search] = createSignal("");
  const [cursor, point] = createSignal(-1);
  const [favorites, star] = createSignal<string[]>([]);
  const providers = createMemo(() =>
    p.models.filter((m, i, choices) => choices.findIndex((x) => x.provider === m.provider) === i),
  );
  const group = () => providers().find((m) => m.provider === provider()) ?? providers()[0];
  const options = createMemo(() => {
    const q = query().trim().toLowerCase();
    return p.models.filter((m) =>
      q
        ? [m.label, m.provider].join(" ").toLowerCase().includes(q)
        : m.provider === group()?.provider,
    );
  });
  let overlay: PopoverHandle | undefined;
  let input: HTMLInputElement | undefined;
  const title = () => p.label ?? "Chat model";
  const label = () => current()?.short || current()?.label || "No models";
  function pick(m: ModelOption) {
    if (m.disabled || p.disabled) return;
    p.onChange(m.value);
    overlay?.hide();
  }
  function changeTab(v: string) {
    filter(v);
    point(-1);
    search("");
  }
  function keyboard(e: KeyboardEvent) {
    if (e.isComposing) return;
    const next = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    const list = options();
    if (next && list.length) {
      e.preventDefault();
      const i =
        cursor() < 0
          ? next > 0
            ? 0
            : list.length - 1
          : (cursor() + next + list.length) % list.length;
      let target = i;
      for (let step = 0; step < list.length && list[target]?.disabled; step++)
        target = (target + next + list.length) % list.length;
      const option = list[target];
      if (!option || option.disabled) return;
      point(target);
      optionsRef.get(option.value)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && list.length) {
      e.preventDefault();
      const match = list[cursor()] ?? list.find((option) => !option.disabled);
      if (match) pick(match);
    } else if (e.key === "Escape" && query()) {
      e.preventDefault();
      e.stopPropagation();
      search("");
      point(-1);
    }
  }
  const optionsRef = new Map<string, HTMLElement>();
  function bind(value: string) {
    onSettled(() => () => {
      optionsRef.delete(value);
    });
    return (el: HTMLElement) => {
      optionsRef.set(value, el);
    };
  }
  function toggle(value: string) {
    star((xs) => (xs.includes(value) ? xs.filter((x) => x !== value) : [...xs, value]));
  }
  onSettled(() => {
    if (!p.initialOpen) return;
    const first = requestAnimationFrame(() => overlay?.show());
    return () => cancelAnimationFrame(first);
  });
  return (
    <Show
      when={p.models.length || !p.onSetup}
      fallback={
        <button
          class="chat-controls__inline-select-trigger chat-controls__model-trigger"
          type="button"
          data-chat-model-setup="true"
          disabled={p.disabled}
          onClick={() => p.onSetup?.()}
        >
          <span class="chat-controls__inline-select-label">Set up a model</span>
        </button>
      }
    >
      <div class="chat-controls__inline-select chat-controls__model-picker">
        <Popover
          id={id}
          label={title()}
          triggerAriaLabel={title() + ": " + (current()?.label ?? label())}
          disabled={p.disabled}
          ref={(instance) => (overlay = instance)}
          placement={p.below ? "bottom-end" : "top-end"}
          class="chat-picker-overlay"
          triggerClass="chat-controls__inline-select-trigger chat-controls__model-trigger"
          onOpenChange={(next) => {
            if (next) {
              changeTab(current()?.provider ?? providers()[0]?.provider ?? "");
              onSettled(() => input?.focus({ preventScroll: true }));
            }
          }}
          trigger={
            <>
              <Show when={current()}>{(m) => <Provider model={m()} trigger />}</Show>
              <span class="chat-controls__inline-select-label">{label()}</span>
              <span class="chat-controls__inline-select-chevron" aria-hidden="true">
                <Icon name="chevronDown" />
              </span>
            </>
          }
        >
          <div
            class="chat-controls__inline-select-menu chat-controls__model-menu"
            aria-label={title()}
            data-chat-model-filtering={query() ? "" : undefined}
          >
            <div class="chat-controls__model-search-wrap">
              <Icon name="search" />
              <input
                class="chat-controls__model-search"
                ref={(el) => (input = el)}
                role="combobox"
                aria-autocomplete="list"
                aria-controls={id + "-options"}
                aria-expanded="true"
                aria-activedescendant={options()[cursor()] ? id + "-option-" + cursor() : undefined}
                placeholder="Search models"
                aria-label="Search models"
                spellcheck="false"
                autocomplete="off"
                value={query()}
                onInput={(e) => {
                  search(e.currentTarget.value);
                  point(0);
                }}
                onKeyDown={keyboard}
              />
            </div>
            <div class="chat-controls__model-browser">
              <Show when={!query() && providers().length > 0}>
                <div
                  class="chat-controls__provider-rail"
                  role="tablist"
                  aria-label={title()}
                  aria-orientation="vertical"
                >
                  <For each={providers()}>
                    {(m) => (
                      <div class="chat-controls__provider-slot">
                        <button
                          type="button"
                          role="tab"
                          class="chat-controls__provider-tab"
                          aria-label={m.provider}
                          aria-selected={group()?.provider === m.provider ? "true" : "false"}
                          onClick={() => changeTab(m.provider)}
                        >
                          <Provider model={m} />
                        </button>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
              <div class="chat-controls__model-pane">
                <div class="chat-controls__model-options">
                  <Show when={!query() && group()}>
                    {(m) => (
                      <div class="chat-controls__provider-heading">
                        <span class="chat-controls__provider-label">{m().provider}</span>
                        <Show when={m().access}>
                          <span class="chat-controls__auth-meta">
                            <span class="chat-controls__auth-meta-label">{m().access}</span>
                          </span>
                        </Show>
                        <Show when={p.onManage}>
                          <IconButton
                            size={28}
                            class="chat-controls__provider-settings"
                            label="Provider settings"
                            icon="settings"
                            onClick={() => p.onManage?.(m().provider)}
                          />
                        </Show>
                      </div>
                    )}
                  </Show>
                  <div
                    class="chat-controls__provider-model-list"
                    id={id + "-options"}
                    role="listbox"
                    aria-label="Models"
                  >
                    <For
                      each={options()}
                      fallback={
                        <div class="chat-controls__model-empty" role="status">
                          No matching models
                        </div>
                      }
                    >
                      {(m, i) => (
                        <div class="chat-controls__model-option-wrap">
                          <div
                            ref={bind(m.value)}
                            role="option"
                            tabindex="-1"
                            aria-disabled={m.disabled ? "true" : undefined}
                            id={id + "-option-" + i()}
                            class={[
                              "chat-controls__inline-select-option chat-controls__model-option",
                              {
                                "chat-controls__inline-select-option--selected":
                                  p.value === m.value,
                              },
                            ]}
                            data-chat-model-highlighted={cursor() === i() ? "" : undefined}
                            aria-label={
                              m.disabled && m.disabledReason
                                ? m.label + ". " + m.disabledReason
                                : m.label
                            }
                            data-chat-model-auth-blocked={
                              m.disabled && m.disabledReason ? "" : undefined
                            }
                            aria-selected={p.value === m.value ? "true" : "false"}
                            onPointerMove={() => point(i())}
                            onClick={() => pick(m)}
                            onKeyDown={(e) => {
                              if (e.target === e.currentTarget && e.key === "Enter") pick(m);
                            }}
                          >
                            <Show when={query()}>
                              <span class="chat-controls__model-option-provider">
                                <Provider model={m} />
                              </span>
                            </Show>
                            <span class="chat-controls__model-option-copy">
                              <span class="chat-controls__model-option-title">
                                <span class="chat-controls__model-option-name">{m.label}</span>
                                <Show when={m.context}>
                                  <span class="chat-controls__model-option-meta">{m.context}</span>
                                </Show>
                              </span>
                            </span>
                            <span class="chat-controls__model-favorite-slot">
                              <Show when={m.value === p.value}>
                                <span class="chat-controls__inline-select-check" aria-hidden="true">
                                  <Icon name="check" />
                                </span>
                              </Show>
                              <button
                                type="button"
                                aria-label={
                                  favorites().includes(m.value)
                                    ? "Remove " + m.label + " from favorites"
                                    : "Add " + m.label + " to favorites"
                                }
                                aria-disabled={m.disabled ? "true" : undefined}
                                aria-pressed={favorites().includes(m.value) ? "true" : "false"}
                                class="chat-controls__model-favorite"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!m.disabled) toggle(m.value);
                                }}
                              >
                                <Icon name="star" />
                              </button>
                            </span>
                          </div>
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Popover>
      </div>
    </Show>
  );
}
