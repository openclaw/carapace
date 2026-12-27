import { PhoneSheet, createPhoneSheetLayout } from "./solid/phone-sheet.tsx";
import { PanelEmptyState } from "./solid/panel-empty-state.tsx";
import { Button } from "./controls.tsx";
import type { JSX } from "@solidjs/web";
import { For, Show, createSignal, createMemo, createUniqueId, onSettled } from "solid-js";
import { DialogHeader } from "./solid/dialog-header.tsx";
import { Icon, type IconName } from "./solid/icon.tsx";
import { Tabs } from "./solid/tabs.tsx";
import { Kbd } from "./solid/kbd.tsx";

export function Dialog(props: {
  title: string;
  children: JSX.Element;
  actions?: JSX.Element;
  onClose: () => void;
  returnFocus?: HTMLElement;
  sheet?: boolean;
  onSubmit?: () => void;
  input?: boolean;
  palette?: boolean;
}) {
  const form = (inSheet: boolean) => (
    <form
      class={["oc-dialog", { "input-dialog": props.input }]}
      onSubmit={(e) => {
        e.preventDefault();
        props.onSubmit?.();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.isComposing) e.preventDefault();
      }}
    >
      <Show when={!inSheet}>
        <DialogHeader title={props.title} onClose={() => props.onClose()} />
      </Show>
      <div class="oc-dialog__body">{props.children}</div>
      <Show when={props.actions}>
        {(actions) => (
          <openclaw-modal-actions class="oc-dialog__footer">{actions()}</openclaw-modal-actions>
        )}
      </Show>
    </form>
  );
  const phone = props.sheet && createPhoneSheetLayout();
  if (phone && phone() && props.returnFocus) {
    const trigger = props.returnFocus;
    const id = createUniqueId();
    onSettled(() => () => {
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    });
    return (
      <PhoneSheet
        id={id}
        label={props.title}
        anchor={trigger}
        ref={(handle) =>
          queueMicrotask(() => {
            if (trigger.isConnected) handle.show();
          })
        }
        onOpenChange={(show) => {
          if (!show) props.onClose();
        }}
      >
        {form(true)}
      </PhoneSheet>
    );
  }
  let box!: HTMLDialogElement;
  onSettled(() => {
    const trigger = props.returnFocus ?? document.activeElement;
    box.showModal();
    return () => {
      box.close();
      if (
        trigger instanceof HTMLElement &&
        trigger.isConnected &&
        (!document.activeElement ||
          document.activeElement === document.body ||
          box.contains(document.activeElement))
      )
        trigger.focus();
    };
  });
  return (
    <openclaw-modal-dialog
      class={{ "cmd-palette-overlay": props.palette, palette: props.palette }}
      style={{
        "--openclaw-modal-width": props.palette ? "min(740px, calc(100vw - 32px))" : undefined,
      }}
    >
      <dialog
        ref={(node) => (box = node)}
        role="dialog"
        aria-modal="true"
        aria-label={props.title}
        class="oc-modal-dialog"
        data-phase="open"
        onCancel={(e) => {
          e.preventDefault();
          props.onClose();
        }}
        onClick={(e) => {
          if (e.target === box) props.onClose();
        }}
      >
        <div class="oc-modal-dialog__body">
          <Show when={props.palette}>{props.children}</Show>
          <Show when={!props.palette}>{form(false)}</Show>
        </div>
        <div class="oc-modal-dialog__overlay-content" />
      </dialog>
    </openclaw-modal-dialog>
  );
}

export function InputDialog(p: {
  title: string;
  value: string;
  onInput: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
  confirm?: string;
  fieldLabel?: string;
  saving?: boolean;
  returnFocus?: HTMLElement;
  sheet?: boolean;
}) {
  function close() {
    if (!p.saving) p.onClose();
  }
  function submit() {
    if (!p.saving && p.value.trim()) p.onSubmit();
  }
  return (
    <Dialog
      title={p.title}
      returnFocus={p.returnFocus}
      input
      sheet={p.sheet}
      onSubmit={submit}
      onClose={close}
      actions={
        <>
          <Button disabled={p.saving} onClick={close}>
            Cancel
          </Button>
          <Button kind="primary" type="submit" busy={p.saving} disabled={!p.value.trim()}>
            {p.confirm ?? "Save"}
          </Button>
        </>
      }
    >
      <label class="field">
        <span class={p.fieldLabel ? undefined : "sr-only"}>{p.fieldLabel ?? p.title}</span>
        <input
          type="text"
          name="value"
          autocomplete="off"
          spellcheck="false"
          autofocus
          disabled={p.saving}
          value={p.value}
          onInput={(e) => p.onInput(e.currentTarget.value)}
        />
      </label>
    </Dialog>
  );
}

export type Command = {
  id: string;
  label: string;
  icon?: IconName;
  key?: string;
  group?: string;
  description?: string;
  kind?: "Sessions" | "Messages";
};
export function CommandList(props: {
  items: readonly Command[];
  placeholder: string;
  empty: string;
  onChoose: (item: Command) => void;
  initial?: string;
  onCompose?: (text: string) => void;
}) {
  const id = createUniqueId();
  const [query, type] = createSignal(props.initial ?? "");
  const [index, point] = createSignal(0);
  const [mode, activate] = createSignal("search");
  const [filter, setFilter] = createSignal("All");
  const matches = createMemo(() =>
    props.items.filter((item) =>
      [item.label, item.description, item.group]
        .join(" ")
        .toLowerCase()
        .includes(query().trim().toLowerCase()),
    ),
  );
  const filtered = createMemo(() =>
    filter() === "All" ? matches() : matches().filter((item) => item.kind === filter()),
  );
  const section = (item?: Command) => item?.group ?? "Navigation";
  const active = () => Math.min(index(), filtered().length - 1);
  let input!: HTMLTextAreaElement;
  const options = new Map<string, HTMLElement>();
  function capture(item: Command) {
    onSettled(() => () => {
      options.delete(item.id);
    });
    return (node: HTMLElement) => {
      options.set(item.id, node);
    };
  }
  function change(v: string) {
    activate(v);
    input.focus();
  }
  const composing = () => mode() === "compose";
  function key(e: KeyboardEvent) {
    if (e.isComposing) return;
    const n = filtered().length;
    if (e.key === "Escape" && query()) {
      e.preventDefault();
      e.stopPropagation();
      type("");
      setFilter("All");
      point(0);
      return;
    }
    if (e.key === "Tab" && !e.shiftKey && props.onCompose) {
      e.preventDefault();
      change(composing() ? "search" : "compose");
      return;
    }
    if (composing()) {
      if (e.key === "Enter" && !e.shiftKey && query().trim()) {
        e.preventDefault();
        props.onCompose?.(query().trim());
      }
      return;
    }
    if (!n) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (active() + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
      const item = filtered()[next];
      if (!item) return;
      point(next);
      options.get(item.id)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filtered()[active()];
      if (item) props.onChoose(item);
    }
  }
  return (
    <div class="cmd-palette-stack">
      <div
        role="tabpanel"
        class={["cmd-palette agent-chat__input", { "cmd-palette--prompt": composing() }]}
      >
        <div class="cmd-palette__entry">
          <div aria-hidden="true" />
          <div class="cmd-palette__input-scroll">
            <textarea
              ref={(el) => (input = el)}
              rows={1}
              autofocus
              class={["cmd-palette__input", { "cmd-palette__input--compose": composing() }]}
              autocorrect="off"
              aria-label={composing() ? "Compose" : props.placeholder}
              aria-autocomplete="list"
              aria-haspopup="listbox"
              aria-controls={id}
              aria-activedescendant={
                active() >= 0 && !composing() ? id + "-" + active() : undefined
              }
              placeholder={composing() ? "Start a task…" : props.placeholder}
              value={query()}
              onInput={(e) => {
                type(e.currentTarget.value);
                if (!e.currentTarget.value.trim()) setFilter("All");
                point(0);
              }}
              onKeyDown={key}
            />
          </div>
        </div>
        <Show when={!composing()}>
          <div class="cmd-palette__search">
            <div class="cmd-palette__search-content">
              <Show when={query().trim()}>
                <div class="cmd-palette__filters" role="group" aria-label="Filter search results">
                  <For each={["All", "Sessions", "Messages"]}>
                    {(kind) => (
                      <button
                        type="button"
                        class="cmd-palette__filter"
                        aria-pressed={filter() === kind ? "true" : "false"}
                        onClick={() => {
                          setFilter(kind);
                          point(0);
                          input.focus();
                        }}
                      >
                        {kind}
                        <span>
                          {
                            matches().filter(
                              (item) => item.kind && (kind === "All" || item.kind === kind),
                            ).length
                          }
                        </span>
                      </button>
                    )}
                  </For>
                </div>
              </Show>
              <div
                role="listbox"
                id={id}
                class="cmd-palette__results"
                hidden={!filtered().length}
                aria-busy="false"
                aria-label={props.placeholder}
              >
                <For each={filtered()}>
                  {(item, i) => (
                    <>
                      <Show when={i() === 0 || section(filtered()[i() - 1]) !== section(item)}>
                        <div class="cmd-palette__group-label">
                          {section(item)}
                          <span class="cmd-palette__group-count">
                            {filtered().filter((x) => section(x) === section(item)).length}
                          </span>
                        </div>
                      </Show>
                      <a
                        ref={capture(item)}
                        href={"#" + item.id}
                        tabindex="-1"
                        role="option"
                        id={id + "-" + i()}
                        class={[
                          "cmd-palette__item",
                          { "cmd-palette__item--active": active() === i() },
                        ]}
                        aria-selected={active() === i() ? "true" : "false"}
                        onPointerMove={() => point(i())}
                        onClick={(ev) => {
                          ev.preventDefault();
                          props.onChoose(item);
                        }}
                      >
                        <span class="nav-item__icon" aria-hidden="true">
                          <Icon name={item.icon ?? "search"} />
                        </span>
                        <span class="cmd-palette__item-copy">
                          <span class="cmd-palette__item-heading">
                            <span class="cmd-palette__item-title">{item.label}</span>
                          </span>
                          <Show when={item.description}>
                            <span class="cmd-palette__item-desc">{item.description}</span>
                          </Show>
                        </span>
                      </a>
                    </>
                  )}
                </For>
              </div>
              <Show when={!filtered().length}>
                <div class="cmd-palette__no-results">
                  <PanelEmptyState
                    icon={<Icon name="search" />}
                    heading={props.empty}
                    description={props.onCompose ? "Press Tab to compose a new session." : ""}
                  />
                </div>
              </Show>
            </div>
          </div>
        </Show>
      </div>
      <div class="cmd-palette__dock">
        <Tabs
          class="cmd-palette__mode-tabs"
          ariaLabel="Mode"
          active={mode()}
          onSelect={(v) => change(v)}
          items={[
            {
              value: "search",
              className: "cmd-palette__mode",
              label: (
                <>
                  <Icon name="search" />
                  Search
                </>
              ),
            },
            {
              value: "compose",
              className: "cmd-palette__mode",
              disabled: !props.onCompose,
              label: (
                <>
                  <Icon name="edit" />
                  Compose
                </>
              ),
            },
          ]}
        />
        <div class="cmd-palette__keys" aria-hidden="true">
          <Show when={!composing() && filtered().length > 0}>
            <span class="cmd-palette__hint">
              <Kbd keys={["↑", "↓"]} always />
              navigate
            </span>
            <span class="cmd-palette__hint">
              <Kbd keys="↵" always />
              select
            </span>
          </Show>
          <span class="cmd-palette__hint">
            <Kbd keys="Tab" always />
            {composing() ? "search" : "compose"}
          </span>
        </div>
      </div>
    </div>
  );
}
