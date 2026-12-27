import { Kbd } from "../components/solid/kbd.tsx";
import { createSignal, For, Show } from "solid-js";
import { Icon } from "../components/solid/icon.tsx";
import { Button, type Person } from "../components/controls.tsx";
import { AgentAvatar } from "../components/agent-avatar.tsx";
import { Popover } from "../components/solid/popover.tsx";
import { createMobileComposerLayout } from "./composer.tsx";

export function ToolRun(p: {
  verb: string;
  file: string;
  path: string;
  status: "ready" | "active" | "failed";
  details: string;
  onOpen: () => void;
  onRetry?: () => void;
}) {
  const [expanded, setOpen] = createSignal(false);
  const title = () => p.verb + " " + p.file;
  const [visible, toggle] = createSignal(true);
  const busy = () => p.status === "active";
  return (
    <div class="chat-group tool chat-group--turn-block chat-group--activity chat-group--with-footer">
      <div class="chat-group-messages">
        <div class={["chat-activity-group", { "chat-activity-group--step": !busy() }]}>
          <Show when={busy()}>
            <button
              type="button"
              class="chat-inline-disclosure chat-activity-group__summary"
              aria-expanded={visible() ? "true" : "false"}
              onClick={() => toggle((x) => !x)}
            >
              <span class="chat-activity-group__icon" aria-hidden="true">
                <Icon name="fileText" />
              </span>
              <span class="chat-tool-disclosure__content">
                <span class="chat-activity-group__label">Reading files</span>
              </span>
              <span class="chat-tool-row__chevron" aria-hidden="true">
                <Icon name="chevronRight" />
              </span>
            </button>
          </Show>
          <div class="chat-activity-group__body" hidden={busy() && !visible()}>
            <div
              class={[
                "chat-tool-msg-collapse chat-tool-msg-collapse--manual",
                { "is-open": expanded() },
              ]}
              aria-busy={p.status === "active" ? "true" : undefined}
            >
              <Show
                when={!busy()}
                fallback={
                  <button
                    type="button"
                    class="chat-inline-disclosure chat-tool-msg-summary chat-tool-row chat-tool-row--running"
                    aria-expanded={expanded() ? "true" : "false"}
                    onClick={() => setOpen((v) => !v)}
                  >
                    <span
                      class="chat-tool-msg-summary__icon"
                      role="img"
                      aria-label="read"
                      title="read"
                    >
                      <Icon name="fileText" />
                    </span>
                    <span class="chat-tool-disclosure__content">
                      <span class="chat-tool-row__title text-shimmer">Read {p.path}</span>
                    </span>
                    <span class="chat-tool-row__chevron" aria-hidden="true">
                      <Icon name="chevronRight" />
                    </span>
                  </button>
                }
              >
                <div class="chat-inline-disclosure chat-tool-msg-summary chat-tool-row chat-tool-row--file">
                  <button
                    type="button"
                    class="chat-tool-row__toggle"
                    aria-label={title()}
                    aria-expanded={expanded() ? "true" : "false"}
                    onClick={() => setOpen((x) => !x)}
                  />
                  <span
                    class="chat-tool-msg-summary__icon"
                    role="img"
                    aria-label="read"
                    title="read"
                  >
                    <Icon name="fileText" />
                  </span>
                  <span class="chat-tool-disclosure__content">
                    <span class="chat-tool-row__verb">{p.verb}</span>
                    <button
                      type="button"
                      class="chat-tool-row__file-link"
                      title="Open file"
                      onClick={() => p.onOpen()}
                    >
                      {p.file}
                    </button>
                  </span>
                  <Show when={p.status === "failed"}>
                    <span class="chat-tool-failure">failed</span>
                  </Show>
                  <span class="chat-tool-row__chevron" aria-hidden="true">
                    <Icon name="chevronRight" />
                  </span>
                </div>
              </Show>
              <Show when={expanded()}>
                <div class="chat-tool-msg-body">
                  <div class="chat-tool-card">
                    <div class="chat-tool-card__header">
                      <button
                        type="button"
                        class="chat-tool-card__detail chat-tool-card__detail-link"
                        onClick={() => p.onOpen()}
                      >
                        from {p.path}
                      </button>
                      <div class="chat-tool-card__actions">
                        <button
                          type="button"
                          class="chat-tool-card__action-btn"
                          aria-label="Open tool details in side panel"
                          onClick={() => p.onOpen()}
                        >
                          <span class="chat-tool-card__action-icon">
                            <Icon name="panelRightOpen" />
                          </span>
                        </button>
                      </div>
                    </div>
                    <div class="chat-tool-card__block">
                      <pre class="chat-tool-card__block-content">
                        <code>{p.details}</code>
                      </pre>
                    </div>
                    <Show when={p.status === "failed" && p.onRetry}>
                      <Button size="sm" onClick={() => p.onRetry?.()}>
                        Retry
                      </Button>
                    </Show>
                  </div>
                </div>
              </Show>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export type Choice = { id: string; label: string; primary?: boolean; quiet?: boolean };
export function Decision(p: {
  agent: Person;
  request: string;
  action: string;
  choices: readonly Choice[];
  scope: string;
  warning?: string;
  expired?: boolean;
  countdown?: string;
  more?: string;
  onMore?: () => void;
  onPick: (value: string) => void;
}) {
  const phone = createMobileComposerLayout();
  const title = () => p.agent.name + " " + p.request;
  const command = () => <div class="exec-approval-command mono">{p.action}</div>;
  const host = () => (
    <div class="exec-approval-meta-row">
      <span>Runs on</span>
      <span class="exec-approval-host">{p.scope}</span>
    </div>
  );
  return (
    <div
      class={[
        "exec-approval-card exec-approval-card--inline exec-approval-card--severity-warning",
        {
          "exec-approval-card--mobile": phone(),
          "exec-approval-card--command": true,
        },
      ]}
    >
      <div class="exec-approval-header">
        <div class="exec-approval-heading">
          <div class="exec-approval-title" title={title()}>
            <span class="exec-approval-sentence">
              <span class="exec-approval-request" />
              <span class="exec-approval-identity">
                <span class="exec-approval-agent" aria-hidden="true">
                  <AgentAvatar person={p.agent} decorative />
                </span>
                <span class="exec-approval-agent-name">{p.agent.name}</span>
              </span>
              <span class="exec-approval-request">{" " + p.request}</span>
            </span>
            <span />
          </div>
        </div>
        <div class="exec-approval-header-status">
          <span
            class="exec-approval-sub exec-approval-countdown"
            role="timer"
            aria-label={p.expired ? "Expired" : "expires in " + p.countdown}
          >
            {p.expired ? "Expired" : p.countdown}
          </span>
        </div>
      </div>
      <Show
        when={phone()}
        fallback={
          <div class="exec-approval-terminal">
            <div class="exec-approval-shell mono">
              <div class="exec-approval-command-line">
                <span aria-hidden="true" class="exec-approval-sigil">
                  $
                </span>
                {command()}
              </div>
            </div>
            <Popover
              id="request-details"
              label="Request details"
              triggerTitle="Request details"
              trigger={<Icon name="info" />}
              triggerClass="oc-icon-button oc-icon-button--28 exec-approval-info"
              class="exec-approval-details"
              placement="top-end"
            >
              <div class="exec-approval-meta">{host()}</div>
            </Popover>
          </div>
        }
      >
        <details class="exec-approval-mobile-disclosure">
          <summary class="exec-approval-mobile-summary">
            <Icon name="terminal" class="exec-approval-mobile-terminal" />
            {command()}
            <Icon name="chevronDown" class="exec-approval-mobile-chevron" />
          </summary>
          <div class="exec-approval-mobile-metadata">
            <div class="exec-approval-meta">
              <div class="exec-approval-mobile-host">{host()}</div>
            </div>
          </div>
        </details>
      </Show>
      <Show when={p.warning}>
        <div class="exec-approval-notes">
          <div class="exec-approval-warning" role="note">
            {p.warning}
          </div>
        </div>
      </Show>
      <div class="exec-approval-footer">
        <Show when={p.more && p.onMore}>
          <button class="exec-approval-more" type="button" onClick={() => p.onMore?.()}>
            {p.more}
          </button>
        </Show>
        <div class="exec-approval-actions">
          <For each={p.choices}>
            {(entry) => (
              <button
                type="button"
                class={["btn btn--sm", { primary: entry.primary, "btn--ghost": entry.quiet }]}
                aria-label={entry.label}
                title={entry.label}
                disabled={p.expired}
                onClick={() => p.onPick(entry.id)}
              >
                <span>{entry.label}</span>
              </button>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
export function ExpiredApproval(p: { action: string; session: string }) {
  return (
    <div class="sidebar-issues-panel__list">
      <article
        class="sidebar-approval-row sidebar-issues-panel__details--warning"
        data-attention-kind="pendingApproval"
      >
        <span class="sidebar-issues-panel__icon sidebar-approval-row__icon" aria-hidden="true">
          <Icon name="shieldQuestion" />
        </span>
        <div class="sidebar-approval-row__content">
          <div class="sidebar-approval-row__header">
            <span class="sidebar-issues-panel__entity" title={p.session}>
              {p.session}
            </span>
            <span
              class="sidebar-approval-row__timer sidebar-approval-row__timer--urgent"
              style={{ display: "contents" }}
              role="timer"
              aria-label="expired"
              title="expired"
            >
              0:00
            </span>
          </div>
          <div class="sidebar-approval-row__command mono" title={p.action}>
            <span aria-hidden="true">$ </span>
            {p.action}
          </div>
          <div class="sidebar-approval-row__actions" role="group" aria-label="Approval decisions">
            <For
              each={[
                ["allow-once", "Allow once", "primary"],
                ["allow-always", "Always allow here", ""],
                ["deny", "Deny", "btn--ghost"],
              ]}
            >
              {([id, label, style]) => (
                <button
                  class={[
                    "btn btn--xs sidebar-approval-row__action",
                    "sidebar-approval-row__action--" + id,
                    style,
                  ]}
                  aria-label={label + ": " + p.action}
                  disabled
                  type="button"
                >
                  {label}
                </button>
              )}
            </For>
          </div>
        </div>
      </article>
    </div>
  );
}
export function Question(p: {
  title: string;
  prompt: string;
  options: readonly Choice[];
  onPick: (value: string) => void;
  onSkip?: () => void;
}) {
  const [selection, choose] = createSignal("");
  const selected = () => p.options.find((option) => option.id === selection())?.id;
  const [folded, fold] = createSignal(false);
  const options: HTMLButtonElement[] = [];
  function key(e: KeyboardEvent) {
    if (e.isComposing || e.altKey || e.metaKey || e.ctrlKey || folded()) return;
    const current = options.findIndex((n) => n === document.activeElement);
    const step =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? -1
          : 0;
    const next =
      step && current >= 0
        ? (current + step + p.options.length) % p.options.length
        : /^[1-9]$/.test(e.key)
          ? Number(e.key) - 1
          : -1;
    if (!p.options[next]) return;
    e.preventDefault();
    options[next]?.focus();
    choose(p.options[next].id);
  }
  return (
    <section
      class="chat-question-panel"
      role="group"
      aria-label="Waiting for your answer"
      onKeyDown={key}
    >
      <div class="chat-question-panel__header">
        <div class="chat-question-panel__topline">
          <div class="chat-question-panel__title">Waiting for your answer</div>
          <span class="chat-question-panel__progress">1/1</span>
          <button
            type="button"
            class="chat-question-panel__collapse"
            aria-expanded={folded() ? "false" : "true"}
            aria-label={folded() ? "Expand question" : "Collapse question"}
            onClick={() => fold((x) => !x)}
          >
            <Icon name="chevronDown" />
          </button>
        </div>
      </div>
      <Show when={!folded()}>
        <div class="chat-question-panel__heading">
          <div class="chat-question-message chat-question-panel__prompt">
            <p>{p.prompt}</p>
          </div>
        </div>
        <div class="chat-question-panel__options" role="radiogroup" aria-label={p.title}>
          <For each={p.options}>
            {(opt, i) => (
              <button
                type="button"
                class={[
                  "chat-question-panel__option",
                  { "chat-question-panel__option--selected": selected() === opt.id },
                ]}
                role="radio"
                ref={(n) => (options[i()] = n)}
                aria-checked={selected() === opt.id ? "true" : "false"}
                data-option-index={i()}
                data-shortcut={i() + 1}
                onClick={(event) => {
                  event.currentTarget.focus({ preventScroll: true });
                  choose(opt.id);
                }}
              >
                <span
                  aria-hidden="true"
                  class="oc-radio"
                  data-checked={selected() === opt.id ? "" : undefined}
                />
                <span class="chat-question-panel__option-copy">
                  <strong class="chat-question-panel__option-label">{opt.label}</strong>
                </span>
                <Kbd keys={i() + 1} always />
              </button>
            )}
          </For>
        </div>
        <div class="chat-question-panel__footer">
          <Show when={p.onSkip}>
            <Button size="sm" class="chat-question-panel__skip" onClick={() => p.onSkip?.()}>
              Skip
            </Button>
          </Show>
          <Button
            size="sm"
            kind="primary"
            class="chat-question-panel__advance"
            disabled={!selected()}
            onClick={() => {
              const value = selected();
              if (value) p.onPick(value);
            }}
          >
            Submit
          </Button>
        </div>
      </Show>
    </section>
  );
}
