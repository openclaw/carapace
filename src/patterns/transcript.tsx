import type { JSX } from "@solidjs/web";
import { CopyButton } from "../components/solid/copy-button.tsx";
import { For, Show, createSignal, onCleanup, onSettled } from "solid-js";
import type { Person } from "../components/controls.tsx";
import { AgentAvatar } from "../components/agent-avatar.tsx";
import { Icon } from "../components/solid/icon.tsx";
import { Tooltip } from "../components/solid/tooltip.tsx";

export type Message = {
  id: string;
  author: Person;
  body: string;
  mine?: boolean;
  quote?: string;
  code?: string;
  language?: string;
  highlighted?: JSX.Element;
  time?: string;
  pending?: boolean;
  content?: JSX.Element;
  image?: boolean;
  attachment?: JSX.Element;
  activity?: () => JSX.Element;
};

function MessageActions(p: { message: Message; onReply?: (m: Message) => void }) {
  const markdown = () => {
    const m = p.message;
    const quote = m.quote?.split(/\r?\n/).map((line) => "> " + line).join("\n");
    let fence = "```";
    for (const run of m.code?.matchAll(/`+/g) ?? []) {
      if (run[0].length >= fence.length) fence = "`".repeat(run[0].length + 1);
    }
    return [quote, m.body, m.code ? fence + "\n" + m.code + "\n" + fence : ""]
      .filter(Boolean)
      .join("\n\n");
  };
  return (
    <div class="chat-group-footer-actions" data-message-actions-for={p.message.id}>
      <Show when={p.onReply}>
        <Tooltip content="Reply">
          <button
            class="chat-reply-btn chat-footer-btn"
            type="button"
            aria-label="Reply to message"
            onClick={() => p.onReply?.(p.message)}
          >
            <Icon name="messageSquare" />
          </button>
        </Tooltip>
      </Show>
      <CopyButton bare text={markdown()} idleLabel="Copy as markdown" class="chat-footer-btn" />
    </div>
  );
}

export function CodeBlock(p: { value: string; language?: string; children?: JSX.Element }) {
  const [wrapped, wrap] = createSignal(false);
  const [overflow, scroll] = createSignal(false);
  const [copied, result] = createSignal<"idle" | "copied" | "copy-failed">("idle");
  let viewport!: HTMLDivElement;
  let content!: HTMLElement;
  let timeout: number | undefined;
  async function copy() {
    clearTimeout(timeout);
    try {
      await navigator.clipboard.writeText(p.value);
      result("copied");
    } catch {
      result("copy-failed");
    }
    timeout = window.setTimeout(() => result("idle"), 1600);
  }
  onCleanup(() => clearTimeout(timeout));
  onSettled(() => {
    const measure = () => scroll(viewport.scrollWidth > viewport.clientWidth + 1);
    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    resize.observe(content);
    measure();
    return () => resize.disconnect();
  });
  const toggle = () => (wrapped() ? "Disable word wrap" : "Enable word wrap");
  const label = () =>
    copied() === "copied" ? "Copied" : copied() === "copy-failed" ? "Copy failed" : "Copy code";
  return (
    <div
      class={[
        "code-block-wrapper",
        { "is-wrapped": wrapped(), "has-horizontal-overflow": overflow() && !wrapped() },
      ]}
    >
      <div class="code-block-header">
        <span class="code-block-lang">{p.language}</span>
        <div class="code-block-actions">
          <button
            type="button"
            class="code-block-wrap"
            title={toggle()}
            aria-label={toggle()}
            aria-pressed={wrapped() ? "true" : "false"}
            onClick={() => wrap((x) => !x)}
          >
            <span class="code-block-wrap__icon" aria-hidden="true" />
          </button>
          <button
            type="button"
            class={["code-block-copy", copied() !== "idle" && copied()]}
            aria-label={label()}
            onClick={() => void copy()}
          >
            <span class="code-block-copy__idle" aria-hidden="true" />
            <span class="code-block-copy__done" aria-hidden="true" />
            <span class="code-block-copy__failed" aria-hidden="true">
              !
            </span>
          </button>
        </div>
      </div>
      <div
        class="code-block-viewport"
        ref={(el) => (viewport = el)}
        tabindex={overflow() && !wrapped() ? 0 : undefined}
        aria-label={p.language || "Code"}
      >
        <pre>
          <code ref={(el) => (content = el)} class={["hljs", p.language && "language-" + p.language]}>
            {p.children ?? p.value}
            {"\n"}
          </code>
        </pre>
      </div>
    </div>
  );
}
function MessageText(p: { message: Message }) {
  return (
    <div class="chat-text">
      <Show when={p.message.quote}>
        <blockquote>
          <p>{p.message.quote}</p>
        </blockquote>
      </Show>
      <Show when={p.message.body}>
        <p>{p.message.body}</p>
      </Show>
      <Show when={p.message.code}>
        {(value) => (
          <CodeBlock value={value()} language={p.message.language}>
            {p.message.highlighted}
          </CodeBlock>
        )}
      </Show>
      {p.message.content}
    </div>
  );
}
function WorkingIndicator() {
  const [seconds, tick] = createSignal(0);
  onSettled(() => {
    const start = Date.now();
    const timer = window.setInterval(() => tick(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  });
  return (
    <div class="chat-working-indicator" role="status" aria-live="off">
      <div class="chat-bubble chat-reading-indicator" aria-hidden="true">
        <Icon name="workingClaw" />
      </div>
      <span class="chat-working-indicator__status">
        <span class="sr-only">Working</span>
        <span class="chat-working-indicator__elapsed" style={{ display: "contents" }}>
          {seconds()}s
        </span>
      </span>
    </div>
  );
}
export function MessageGroup(p: {
  message: Message;
  last?: boolean;
  onReply?: (m: Message) => void;
}) {
  const content = () => (
    <>
      <Show
        when={
          p.message.body ||
          p.message.content ||
          p.message.code ||
          p.message.quote ||
          !p.message.attachment
        }
      >
        <div
          class={["chat-bubble chat-bubble--first", { streaming: p.message.pending }]}
          data-message-id={p.message.id}
        >
          <Show when={p.message.mine} fallback={<MessageText message={p.message} />}>
            <div class="chat-message-avatar-anchor">
              <MessageText message={p.message} />
            </div>
          </Show>
        </div>
      </Show>
      <Show when={p.message.pending}>
        <WorkingIndicator />
      </Show>
      <Show when={p.message.attachment}>
        {(item) => (
          <div class={["chat-bubble", { "chat-bubble--with-images": p.message.image }]}>
            {item()}
          </div>
        )}
      </Show>
    </>
  );
  return (
    <div
      class={[
        "chat-group",
        p.message.mine ? "user" : "assistant",
        {
          "chat-group--with-footer": true,
          "chat-group--latest-assistant": !p.message.mine && p.last && !p.message.pending,
        },
      ]}
      data-chat-row-key={p.message.id}
      aria-busy={p.message.pending ? "true" : undefined}
      data-chat-streaming={p.message.pending ? "true" : undefined}
    >
      <Show when={!p.message.mine}>
        <AgentAvatar person={p.message.author} class="chat-avatar assistant" />
      </Show>
      <div class="chat-group-messages">
        <Show when={p.message.pending} fallback={content()}>
          <div class="chat-agent-run-body" style={{ display: "contents" }}>
            {content()}
          </div>
        </Show>
      </div>
      <Show
        when={!p.message.pending}
        fallback={<div class="chat-group-footer" aria-hidden="true" />}
      >
        <div class="chat-group-footer">
          <Show when={p.message.mine}>
            <MessageActions message={p.message} onReply={p.onReply} />
          </Show>
          <div class="chat-group-footer__meta">
            <Show when={!p.message.mine}>
              <span class="chat-sender-name">{p.message.author.name}</span>
            </Show>
            <Show when={p.message.time}>
              {(time) => (
                <Tooltip content={time()}>
                  <time aria-live="off" class="chat-group-timestamp">
                    {time()}
                  </time>
                </Tooltip>
              )}
            </Show>
          </div>
          <Show when={!p.message.mine}>
            <MessageActions message={p.message} onReply={p.onReply} />
          </Show>
        </div>
      </Show>
    </div>
  );
}

export function Transcript(p: {
  messages: readonly Message[];
  label: string;
  onReply?: (m: Message) => void;
  direct?: boolean;
}) {
  return (
    <div class="chat-thread-viewport">
      <div
        role="log"
        class={["chat-thread chat-thread--annotations", { "chat-thread--direct": p.direct }]}
        aria-label={p.label}
      >
        <div class="chat-thread-content">
          <div class="chat-thread-inner">
            <For each={p.messages} keyed={(x) => x.id}>
              {(m, i) => (
                <div class={["chat-virtual-row", { "chat-virtual-row--first": i() === 0 }]}>
                  <Show
                    when={m().activity}
                    fallback={
                      <MessageGroup
                        message={m()}
                        onReply={p.onReply}
                        last={i() === p.messages.length - 1}
                      />
                    }
                  >
                    {(render) => render()()}
                  </Show>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
    </div>
  );
}
