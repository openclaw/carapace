import type { JSX } from "@solidjs/web";
import { createSignal, createMemo, createUniqueId, For, Show } from "solid-js";
import { createMediaQuery } from "../lib/reactive/platform.ts";
import { createScrollStateRef } from "../lib/reactive/scroll-state.ts";
import { StrokeIcon } from "../components/solid/stroke-icon.tsx";
import { Icon, type IconName } from "../components/solid/icon.tsx";
import { IconButton } from "../components/solid/icon-button.tsx";
import { Menu } from "../components/solid/menu.tsx";
import { MenuHeading } from "../components/solid/menu-heading.tsx";
import { Popover } from "../components/solid/popover.tsx";
import { Tooltip } from "../components/solid/tooltip.tsx";
import { createPhoneSheetLayout } from "../components/solid/phone-sheet.tsx";

export type DraftFile = { label: string; size: string; image?: string };
export type CommandOption = { value: string; label?: string; icon?: IconName; description: string };
function Effort(p: { disabled?: boolean; value: string; onChange: (v: string) => void }) {
  return (
    <Menu
      class="chat-controls__inline-select chat-controls__effort-picker"
      id={createUniqueId()}
      disabled={p.disabled}
      label={"Effort: " + p.value}
      triggerClass="chat-controls__inline-select-trigger chat-controls__effort-trigger"
      trigger={
        <>
          <span class="chat-controls__effort-gauge">
            <StrokeIcon aria-hidden="true">
              <path class="chat-controls__effort-gauge-dial" d="M3.34 17a10 10 0 1 1 17.32 0" />
              <path
                class="chat-controls__effort-gauge-progress"
                d="M3.34 17a10 10 0 1 1 17.32 0"
                pathLength="1"
                stroke="var(--muted)"
                stroke-dasharray={
                  (p.value === "Medium" ? 0.5 : p.value === "Low" ? 0.25 : 0.75) + " 1"
                }
              />
              <path
                class="chat-controls__effort-gauge-needle"
                d="M12 12V6"
                style={{
                  transform:
                    "rotate(" + (p.value === "Medium" ? 0 : p.value === "Low" ? -60 : 60) + "deg)",
                }}
              />
              <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
            </StrokeIcon>
          </span>
          <span class="chat-controls__inline-select-label">{p.value}</span>
          <span class="chat-controls__inline-select-chevron">
            <Icon name="chevronDown" />
          </span>
        </>
      }
      placement="top-end"
      items={["Low", "Medium", "High"].map((v) => ({
        id: v,
        label: v,
        type: "radio" as const,
        checked: v === p.value,
      }))}
      onSelect={(item) => p.onChange(item.id)}
    />
  );
}
export function createMobileComposerLayout() {
  return createMediaQuery(
    "(max-width: 900px), (max-width: 932px) and (max-height: 500px) and (orientation: landscape)",
  );
}
export function Composer(p: {
  placeholder: string;
  initial?: string;
  disabled?: boolean;
  sending?: boolean;
  limit: number;
  file?: DraftFile;
  suggestions: CommandOption[];
  onAttach?: () => void;
  onDetach?: () => void;
  onSubmit: (value: string) => void;
  onCancel?: () => void;
  model?: JSX.Element;
  context?: string;
  effort?: string;
  onEffort?: (value: string) => void;
  permission?: string;
  onPermission?: (value: string) => void;
  onVoice?: (action: "dictate" | "talk") => void;
  approval?: JSX.Element;
  question?: JSX.Element;
  disabledReason?: string;
  active?: boolean;
  reply?: string;
  onCancelReply?: () => void;
  focusRef?: (el: HTMLTextAreaElement) => void;
}) {
  const [text, write] = createSignal(p.initial ?? "");
  const [cursor, move] = createSignal(0);
  const [dismissed, dismiss] = createSignal(false);
  const [editing, focus] = createSignal(false);
  const phone = createPhoneSheetLayout();
  const mobile = createMobileComposerLayout();
  const id = createUniqueId();
  let input!: HTMLTextAreaElement;
  const options = createMemo(() =>
    text().startsWith("/") && !text().includes(" ") && !dismissed()
      ? p.suggestions.filter((x) => x.value.startsWith(text().toLowerCase()))
      : [],
  );
  const scrollRef = createScrollStateRef(
    (el, state) => {
      el.dataset.scrollable = String(state.scrollable);
      el.dataset.atStart = String(state.atStart);
      el.dataset.atEnd = String(state.atEnd);
    },
    { trackScroll: true, content: options },
  );
  const invalid = () => text().length > p.limit;
  const hasDraft = () => !!text().trim() || !!p.file;
  const ready = () => !p.disabled && !p.sending && !invalid() && hasDraft();
  function choose(value: string) {
    write(value + " ");
    input.focus();
    move(0);
    dismiss(true);
  }
  function submit() {
    if (!ready()) return;
    p.onSubmit(text().trim());
    write("");
    input.focus();
    move(0);
    dismiss(false);
  }
  function key(e: KeyboardEvent) {
    if (e.isComposing) return;
    const list = options();
    if (list.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        const next = (cursor() + step + list.length) % list.length;
        move(next);
        input.ownerDocument.getElementById(id + next)?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        dismiss(true);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        const item = list[cursor()] ?? list[0];
        if (item) choose(item.value);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }
  const prompt = () => p.permission ?? "Default";
  const editingNow = () => editing() || p.active || !!p.reply || hasDraft();
  return (
    <div class="chat-footer">
      <div
        class="agent-chat__composer-shell"
        data-mobile-composer={mobile() ? "true" : undefined}
        data-composer-editing={editingNow() ? "true" : "false"}
        data-composer-resting={phone() && !editingNow() ? "true" : undefined}
        onFocusIn={(event) => {
          if (event.target === input) focus(true);
        }}
        onFocusOut={(e) => {
          if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget))
            focus(false);
        }}
      >
        <div class="agent-chat__composer-float">
          <Show when={mobile() && p.approval}>
            {(box) => <div class="agent-chat__mobile-approval">{box()}</div>}
          </Show>
          <div class="chat-footer__context">
            <Show when={p.question}>
              {(panel) => <div class="agent-chat__question-dock">{panel()}</div>}
            </Show>
            <Show when={!mobile() && p.approval}>
              {(box) => <div class="chat-inline-approval">{box()}</div>}
            </Show>
            <div class="agent-chat__composer-notices">
              <Show when={p.disabled}>
                <div class="agent-chat__composer-status" data-tone="info">
                  <div
                    class="agent-chat__composer-status-band"
                    role="status"
                    aria-live="polite"
                    aria-busy="false"
                    id={id + "-status"}
                  >
                    <span class="agent-chat__composer-status-icon" aria-hidden="true">
                      <Icon name="shieldQuestion" />
                    </span>
                    <span class="agent-chat__composer-status-text">
                      {p.disabledReason ?? "Reconnect to send messages."}
                    </span>
                  </div>
                </div>
              </Show>
              <Show when={invalid()}>
                <div class="agent-chat__composer-status" role="alert">
                  Message exceeds the limit of {p.limit} characters.
                </div>
              </Show>
              <Show when={p.reply}>
                <div class="chat-reply-preview">
                  {p.reply}
                  <IconButton
                    icon="x"
                    size={28}
                    label="Cancel reply"
                    onClick={() => p.onCancelReply?.()}
                  />
                </div>
              </Show>
            </div>
          </div>
        </div>
        <div
          class={[
            "agent-chat__input agent-chat__input--chat agent-chat__input--mobile-toolbar",
            { "agent-chat__input--disabled": p.disabled },
          ]}
        >
          <Show when={options().length}>
            <div
              class="slash-menu slash-menu--commands"
              role="listbox"
              id={id}
              aria-label="Commands"
            >
              <div ref={scrollRef} class="slash-menu__scroll">
                <div class="slash-menu-group">
                  <MenuHeading label="Session" />
                  <For each={options()}>
                    {(option, i) => (
                      <div
                        role="option"
                        tabindex="-1"
                        aria-selected={cursor() === i() ? "true" : "false"}
                        id={id + i()}
                        class={["slash-menu-item", { "slash-menu-item--active": i() === cursor() }]}
                        onPointerMove={() => move(i())}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => choose(option.value)}
                      >
                        <span class="slash-menu-icon">
                          <Icon name={option.icon ?? "terminal"} />
                        </span>
                        <span class="slash-menu-copy">
                          <span class="slash-menu-name">{option.label ?? option.value}</span>{" "}
                          <span class="slash-menu-desc">{option.description}</span>
                        </span>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </div>
          </Show>
          <div class="agent-chat__composer-lede">
            <Show when={p.file}>
              {(file) => (
                <div
                  class="chat-attachments-preview"
                  data-scrollable="false"
                  data-at-start="true"
                  data-at-end="true"
                >
                  <div class="chat-attachment-thumb chat-attachment-thumb--file" aria-busy="false">
                    <Tooltip content={file().label + " · " + file().size}>
                      <div class="chat-attachment-file">
                        <span class="chat-attachment-file__icon" data-family="markdown">
                          <Icon name="fileText" />
                        </span>
                        <span class="chat-attachment-file__body">
                          <span class="chat-attachment-file__name">{file().label}</span>
                          <span class="chat-attachment-file__type">
                            {file().label.split(".").at(-1)?.toUpperCase()}
                          </span>
                        </span>
                      </div>
                    </Tooltip>
                    <Show when={p.onDetach}>
                      <IconButton
                        size={32}
                        tooltip={false}
                        class="chat-attachment-remove"
                        label={"Remove " + file().label}
                        icon="x"
                        onClick={() => p.onDetach?.()}
                      />
                    </Show>
                  </div>
                </div>
              )}
            </Show>
          </div>
          <div class="agent-chat__composer-input-row">
            <div class="agent-chat__composer-combobox">
              <label class="sr-only" for={id + "-input"}>
                Chat composer
              </label>
              <textarea
                id={id + "-input"}
                ref={(el) => {
                  input = el;
                  p.focusRef?.(el);
                }}
                rows={1}
                aria-label="Chat composer"
                aria-describedby={p.disabled ? id + "-status" : undefined}
                placeholder={p.placeholder}
                disabled={p.disabled}
                value={text()}
                aria-invalid={invalid() ? "true" : undefined}
                aria-controls={options().length ? id : undefined}
                aria-autocomplete="list"
                aria-activedescendant={options().length ? id + cursor() : undefined}
                onInput={(e) => {
                  write(e.currentTarget.value);
                  move(0);
                  dismiss(false);
                }}
                onKeyDown={key}
              />
              <Show when={!text()}>
                <span class="agent-chat__composer-placeholder" aria-hidden="true">
                  {p.placeholder}
                </span>
              </Show>
            </div>
          </div>
          <div
            class="agent-chat__composer-footer"
            onMouseDown={(event) => {
              if (
                event.button === 0 &&
                document.activeElement === input &&
                event.target instanceof Element &&
                event.target.closest("button")
              )
                event.preventDefault();
            }}
          >
            <div class="agent-chat__composer-lead agent-chat__composer-meta">
              <Show when={p.onAttach}>
                <div class="agent-chat__attach-menu agent-chat__capability-menu">
                  <Menu
                    id={id + "-attach"}
                    label="Add attachment"
                    class="agent-chat__attach-control"
                    placement="top-start"
                    disabled={!!p.disabled || !!p.file}
                    panelClass="agent-chat__capability-menu-panel"
                    trigger={<Icon name="plus" />}
                    triggerClass="agent-chat__input-btn agent-chat__input-btn--attach"
                    items={[
                      { label: "Attach sample file", id: "file", icon: <Icon name="paperclip" /> },
                    ]}
                    onSelect={() => p.onAttach?.()}
                  />
                </div>
              </Show>
              <Show when={p.onPermission}>
                <Menu
                  id={id + "-permission"}
                  disabled={p.disabled}
                  label={"Permissions: " + prompt()}
                  placement="top-start"
                  class="chat-controls__inline-select chat-controls__permission-picker"
                  triggerClass="chat-controls__inline-select-trigger chat-controls__permission-trigger chat-controls__permission-trigger--default"
                  panelClass="chat-controls__permission-menu"
                  trigger={
                    <>
                      <span class="chat-controls__permission-icon">
                        <Icon name="shield" />
                      </span>
                      <span class="chat-controls__inline-select-label chat-controls__permission-label">
                        {prompt()}
                      </span>
                    </>
                  }
                  items={["Default", "Read only"].map((v) => ({
                    id: v,
                    label: v,
                    type: "radio" as const,
                    checked: v === prompt(),
                  }))}
                  onSelect={(item) => p.onPermission?.(item.id)}
                />
              </Show>
            </div>
            <div class="agent-chat__composer-trail">
              <Show when={p.context}>
                <div class="agent-chat__composer-meta agent-chat__composer-context">
                  <div
                    class="context-usage"
                    style={{
                      "--ctx-color": "var(--muted)",
                      "--ctx-bg": "color-mix(in srgb, var(--muted) 8%, transparent)",
                    }}
                  >
                    <Popover
                      id={id + "-context"}
                      label={"Session context usage: " + p.context}
                      placement="top"
                      triggerClass="context-ring"
                      class="context-usage__popover"
                      trigger={
                        <svg
                          viewBox="0 0 16 16"
                          width="16"
                          height="16"
                          class="context-ring__dial"
                          aria-hidden="true"
                        >
                          <circle class="context-ring__track" cx="8" cy="8" r="6" />
                        </svg>
                      }
                    >
                      <span>Context · {p.context}</span>
                    </Popover>
                  </div>
                </div>
              </Show>
              <div class="agent-chat__composer-controls">
                <span class="chat-composer-lit-content" style={{ display: "contents" }}>
                  <div class="chat-composer-model-control">
                    <div class="chat-controls__session chat-controls__model chat-controls__model-settings">
                      {p.model}
                      <Show when={p.onEffort}>
                        <Effort
                          disabled={p.disabled}
                          value={p.effort ?? "Medium"}
                          onChange={(v) => p.onEffort?.(v)}
                        />
                      </Show>
                    </div>
                  </div>
                </span>
              </div>
              <div class="agent-chat__composer-actions">
                <Show when={p.onVoice}>
                  <span class="chat-talk-control">
                    <Tooltip content="Dictation">
                      <button
                        type="button"
                        class="chat-send-btn chat-send-btn--voice"
                        aria-label="Dictation"
                        onClick={() => p.onVoice?.("dictate")}
                      >
                        <Icon name="mic" />
                        <span class="agent-chat__control-label">Dictation</span>
                      </button>
                    </Tooltip>
                  </span>
                </Show>
                <span class="chat-mobile-primary-action chat-desktop-primary-action">
                  <Show
                    when={p.sending && p.onCancel}
                    fallback={
                      <Show
                        when={!hasDraft() && p.onVoice}
                        fallback={
                          <button
                            type="button"
                            aria-label="Send message"
                            class="chat-send-btn chat-send-btn--send"
                            disabled={!ready()}
                            onClick={submit}
                          >
                            <Icon name="arrowUp" />
                          </button>
                        }
                      >
                        <button
                          type="button"
                          aria-label="Tap to talk"
                          class="chat-send-btn chat-send-btn--talk-idle"
                          onClick={() => p.onVoice?.("talk")}
                        >
                          <Icon name="audioLines" />
                        </button>
                      </Show>
                    }
                  >
                    <button
                      type="button"
                      aria-label="Stop"
                      class="chat-send-btn chat-send-btn--stop"
                      onClick={() => p.onCancel?.()}
                    >
                      <Icon name="stop" />
                    </button>
                  </Show>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
