import { createSignal, onSettled, Show, For } from "solid-js";
import {
  Button,
  Connection,
  ConnectionSection,
  Dialog,
  Icon,
  SettingsRow,
  SettingsSecretInput,
  MessageGroup,
  CopyButton,
  type Message,
} from "@openclaw/carapace";
import type { Scenario } from "./scenario.ts";
import { longTitle, longText } from "./data.ts";
import { ChannelsExample } from "./settings.tsx";
const mark = "./webui/favicon.svg";

export function HostStatus(p: { s: Scenario; initial: number; reset?: () => void }) {
  const [state, set] = createSignal(p.initial);
  const [secret, change] = createSignal("");
  const [show, reveal] = createSignal(false);
  const [address, edit] = createSignal("wss://gateway.example:443");
  const [saved, notify] = createSignal("");
  const connected = () => state() === 0;
  function connect() {
    if (!/^wss?:\/\/[^/\s]+(?:\/.*)?$/.test(address())) {
      set(1);
      notify("Check the Gateway URL.");
      return;
    }
    set(2);
    notify("");
    setTimeout(() => {
      set(0);
      change("");
      notify("Connected in this preview.");
    }, 675);
  }
  return (
    <>
      <ConnectionSection
        title="Connection"
        status={connected() ? "Connected" : state() === 1 ? "Disconnected" : "Reconnecting…"}
        kind={connected() ? "ok" : "warn"}
        host={"gateway.example"}
        tick={connected() ? "30s tick" : undefined}
        feedback={saved()}
        actions={
          <>
            <Button
              kind={state() === 1 ? "primary" : "secondary"}
              disabled={state() === 2}
              onClick={connect}
            >
              <Show when={state() === 2}>
                <span class="btn__spinner" aria-hidden="true" />
              </Show>
              {state() === 1 ? "Connect" : state() === 2 ? "Reconnecting…" : "Reconnect"}
            </Button>
          </>
        }
      >
        <SettingsRow
          title="Gateway URL"
          description="Use wss:// when the Gateway sits behind HTTPS or Tailscale Serve."
          control={
            <input
              class="settings-input"
              type="text"
              autocomplete="off"
              aria-label="Gateway URL"
              inputmode="url"
              autocapitalize="none"
              autocorrect="off"
              spellcheck="false"
              title={address()}
              value={address()}
              placeholder="wss://gateway.example:443"
              onInput={(e) => edit(e.currentTarget.value)}
            />
          }
        />
        <SettingsRow
          title="Gateway secret"
          stackedOnNarrow
          description={
            p.s.long
              ? longText
              : "Tokens are saved for this tab after connecting. Passwords are never stored."
          }
          control={
            <div class="settings-input-with-hint">
              <SettingsSecretInput
                ariaLabel="Gateway secret"
                value={secret()}
                visible={show()}
                onToggle={() => reveal((x) => !x)}
                onInput={change}
                toggleLabel="Toggle secret visibility"
                placeholder="Sample value only"
              />
            </div>
          }
        />
      </ConnectionSection>
      <Show when={p.reset}>
        <div class="row">
          <Button kind="ghost" onClick={() => p.reset?.()}>
            Back to setup
          </Button>
        </div>
      </Show>
    </>
  );
}
const intro = "Hi, I'm OpenClaw — let's hatch your agent.";
const details =
  "No menus here: tell me what you want and I'll do the configuring. I looked around this machine:";
const security = "https://docs.openclaw.ai/security";
const choices = [
  { label: "Yes — set it up", value: "setup", recommended: true },
  {
    label: "What will you change?",
    value: "review",
    description: "Ask before anything is written.",
  },
];
function Introduction() {
  return (
    <div class="chat-group assistant chat-group--with-footer">
      <img class="identity-avatar--agent chat-avatar assistant" src={mark} alt="OpenClaw" />
      <div class="chat-group-messages">
        <div class="chat-bubble chat-bubble--first">
          <div class="chat-text">
            <h2>{intro}</h2>
            <p>{details}</p>
            <ul>
              <li>
                AI: local/atlas-local — already verified with a real reply; switching later is one
                sentence.
              </li>
              <li>Workspace: /workspace/demo</li>
              <li>Gateway: runs locally, private to this machine (token auth).</li>
            </ul>
            <p>
              Say <strong>yes</strong> and I'll set all of that up now.
            </p>
            <p>
              Heads up: your agent gets real access to this machine —{" "}
              <a class="markdown-bare-url" href={security} target="_blank" rel="noreferrer">
                {security}
              </a>
              <br />
              Afterwards: <code>talk to agent</code> to meet your agent right here. Channels are
              optional: use <code>connect discord</code>, <code>connect slack</code>,{" "}
              <code>connect telegram</code>, <code>connect whatsapp</code> (or <code>channels</code>{" "}
              for the full list) if you want to chat from another service.
            </p>
          </div>
        </div>
      </div>
      <div class="chat-group-footer">
        <div class="chat-group-footer__meta">
          <span class="chat-sender-name">OpenClaw</span>
          <time class="chat-group-timestamp" aria-live="off">
            Just now
          </time>
        </div>
        <div class="chat-group-footer-actions">
          <CopyButton
            text={intro + "\n\n" + details}
            bare
            idleLabel="Copy as markdown"
            class="chat-footer-btn"
          />
        </div>
      </div>
    </div>
  );
}
export function SetupExample(p: { s: Scenario }) {
  const [view, change] = createSignal(p.s.state);
  const [open, display] = createSignal("");
  const [messages, append] = createSignal<Message[]>([]);
  const [text, edit] = createSignal("");
  const [review, set] = createSignal(false);
  let scroll: HTMLDivElement | undefined;
  function reset() {
    change(0);
    append([]);
    set(false);
    edit("");
  }
  function say() {
    if (!text().trim()) return;
    const prompt = text().trim();
    append((old) => [
      ...old,
      { id: "user-" + old.length, body: prompt, author: { name: "You" }, mine: true },
      {
        id: "bot-" + old.length,
        body: "This is an offline setup preview. You can inspect the proposed changes or skip setup.",
        author: { name: "OpenClaw", image: mark },
      },
    ]);
    edit("");
  }
  onSettled(() => {
    if (view() !== 0) return;
    void messages().length;
    void review();
    const id = requestAnimationFrame(() => {
      if (scroll) scroll.scrollTop = scroll.scrollHeight;
    });
    return () => cancelAnimationFrame(id);
  });
  const input = "Message OpenClaw…";
  return (
    <Show
      when={view() === 0}
      fallback={<HostStatus s={p.s} initial={view() === 1 ? 0 : 1} reset={reset} />}
    >
      <Connection
        messagesRef={(el) => (scroll = el)}
        header={
          <>
            <button
              type="button"
              class="sidebar-issues-button"
              aria-label="1 notification"
              aria-haspopup="dialog"
              aria-expanded={open() === "Notifications" ? "true" : "false"}
              onClick={() => display("Notifications")}
            >
              <span class="sidebar-issues-button__icon">
                <Icon name="inbox" />
              </span>
              <span class="sidebar-issues-button__count">1</span>
            </button>
            <button
              class="btn btn--ghost custodian__history-toggle"
              aria-expanded={open() === "History" ? "true" : "false"}
              type="button"
              onClick={() => display("History")}
            >
              History
            </button>
            <button class="btn btn--ghost" type="button" onClick={() => change(2)}>
              Exit setup
            </button>
          </>
        }
        intro={<Introduction />}
        choices={{
          header: "Ready when you are",
          question: p.s.long ? longTitle : "Should I set all of that up now?",
          options: choices,
          onSkip: () => change(2),
          onSelect: (key) => (key === "review" ? set(true) : change(1)),
        }}
        composer={
          <div class="agent-chat__composer-shell">
            <div class="agent-chat__input">
              <div class="agent-chat__composer-input-row">
                <div class="agent-chat__composer-combobox">
                  <textarea
                    rows={1}
                    value={text()}
                    aria-label={input}
                    placeholder={input}
                    onInput={(e) => edit(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (!e.isComposing && e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        say();
                      }
                    }}
                  />
                  <Show when={!text()}>
                    <span class="agent-chat__composer-placeholder" aria-hidden="true">
                      {input}
                    </span>
                  </Show>
                </div>
                <div class="agent-chat__composer-actions">
                  <button
                    class="chat-send-btn"
                    aria-label="Send"
                    type="button"
                    disabled={!text().trim()}
                    onClick={say}
                  >
                    <Icon name="arrowUp" />
                    <span class="agent-chat__control-label">Send</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        }
      >
        <Show when={review()}>
          <MessageGroup
            message={{
              id: "review",
              author: { name: "OpenClaw", image: mark },
              body: "The preview uses /workspace/demo, a local model and a local Gateway. No files or settings will be written.",
            }}
          />
        </Show>
        <For each={messages()}>{(message) => <MessageGroup message={message} />}</For>
      </Connection>
      <Show when={open()}>
        <Dialog title={open()} onClose={() => display("")}>
          <Show
            when={open() === "History"}
            fallback={
              <Show
                when={open() === "Channels"}
                fallback={
                  <SettingsRow
                    title="Reach OpenClaw outside this app"
                    description="The web app already works. Add a channel only if you want to message OpenClaw from another service."
                    control={
                      <Button size="sm" onClick={() => display("Channels")}>
                        Set up a channel
                      </Button>
                    }
                  />
                }
              >
                <ChannelsExample s={p.s} />
              </Show>
            }
          >
            <For each={messages()} fallback={<p>No previous changes.</p>}>
              {(m) => <SettingsRow title={m.author.name} description={m.body} />}
            </For>
          </Show>
        </Dialog>
      </Show>
    </Show>
  );
}
