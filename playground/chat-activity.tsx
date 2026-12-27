import { Show, createSignal, onSettled } from "solid-js";
import {
  Decision,
  ToolRun,
  Question,
  Dialog,
  Button,
  Attachment,
  InlineAlert,
  type Message,
  type Choice,
  type AttachmentFile,
} from "@openclaw/carapace";
import { people, longText, longTitle } from "./data.ts";
import type { Scenario } from "./scenario.ts";
import avatar from "./assets/coral.svg";
const illustration = "./webui/sample-image.png";
const agent = { name: "Molty", emoji: "🦞", image: avatar };
const approve: Choice[] = [
  { id: "deny", label: "Deny", quiet: true },
  { id: "always", label: "Always allow" },
  { id: "once", label: "Allow once", primary: true },
];
const question = [
  { id: "summary", label: "Summary" },
  { id: "report", label: "Full report" },
];
const documentText = "# Attachment fixture\n\nA Markdown attachment delivered as a compact card.\n";
const notes: AttachmentFile = {
  label: "notes.md",
  type: "MD",
  size: new TextEncoder().encode(documentText).length + " B",
  href: "data:text/markdown;charset=utf-8," + encodeURIComponent(documentText),
};
const image: AttachmentFile = {
  label: "sample-image.png",
  size: "1.5 KB",
  image: true,
  href: illustration,
};
const fileText =
  "function keepAnchor(top: number, delta: number) {\n  return Math.max(0, top + delta)\n}";
const queue = ["openclaw export --target production", "openclaw status"];
function Countdown() {
  const [left, tick] = createSignal(4 * 3600 - 1);
  onSettled(() => {
    const timer = window.setInterval(() => tick((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(timer);
  });
  return () =>
    [
      Math.floor(left() / 3600),
      String(Math.floor(left() / 60) % 60).padStart(2, "0"),
      String(left() % 60).padStart(2, "0"),
    ].join(":");
}
export function activityScene(s: Scenario) {
  const tool = s.id === 33;
  const approval = s.id === 34;
  const hasImage = s.id === 35 && s.state === 0;
  const isQuestion = approval && s.state === 2;
  const [view, open] = createSignal(false);
  const [state, update] = createSignal(s.state);
  const [pending, requests] = createSignal(queue);
  const [outcome, respond] = createSignal("");
  const countdown = approval ? Countdown() : undefined;
  const file = () =>
    hasImage ? image : { ...notes, label: s.long ? longTitle + ".md" : notes.label };
  const details = () =>
    state() === 2 ? "The file could not be opened." : state() === 1 ? "Reading…" : fileText;
  const choice = (id: string) => {
    const answer = (isQuestion ? question : approve).find((item) => item.id === id);
    respond(answer?.label ?? "");
    requests((all) => all.slice(1));
  };
  function Approval() {
    return (
      <Show
        when={!outcome()}
        fallback={
          <div class="agent-chat__composer-notices">
            <InlineAlert
              tone="info"
              action={
                <Button
                  size="sm"
                  onClick={() => {
                    if (!pending().length) requests(queue);
                    respond("");
                  }}
                >
                  {pending().length && !isQuestion ? "Next request" : "Reset"}
                </Button>
              }
            >
              {outcome()} · Preview only
            </InlineAlert>
          </div>
        }
      >
        <Show
          when={isQuestion}
          fallback={
            <Decision
              agent={agent}
              request="wants to run a command"
              action={s.long ? longText : (pending()[0] ?? "")}
              choices={approve}
              expired={state() === 1 || countdown?.() === "0:00:00"}
              countdown={countdown?.()}
              scope="mock-workstation.invalid"
              more={pending().length > 1 ? "1 more pending" : undefined}
              onMore={() => requests((items) => items.slice(1).concat(items.slice(0, 1)))}
              warning="This action writes outside the preview workspace."
              onPick={choice}
            />
          }
        >
          <Question
            title="Choose a format"
            prompt="What should be included?"
            options={question}
            onSkip={() => respond("Skipped")}
            onPick={choice}
          />
        </Show>
      </Show>
    );
  }
  function Read() {
    return (
      <ToolRun
        verb={state() === 2 ? "Couldn't read" : "Read"}
        file="chat-thread.ts"
        path="ui/src/pages/chat/chat-thread.ts"
        status={state() === 0 ? "ready" : state() === 1 ? "active" : "failed"}
        details={details()}
        onOpen={() => open(true)}
        onRetry={() => {
          update(1);
          setTimeout(() => update(0), 650);
        }}
      />
    );
  }
  function File() {
    return (
      <Attachment
        file={file()}
        onOpen={() => open(true)}
        failed={state() === 2}
        onRetry={() => update(1)}
        onCopyImage={async () => {
          const blob = await (await fetch(illustration)).blob();
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        }}
      />
    );
  }
  const messages = (): Message[] => {
    const user = (body: string) => ({
      id: "user",
      mine: true,
      author: people[0],
      time: "Now",
      body,
    });
    const reply = (id: string, body: string) => ({ id, author: agent, time: "Now", body });
    if (s.id === 35)
      return [
        user("Show me the attachment."),
        {
          ...reply("file", hasImage ? "Images" : "Documents"),
          attachment: <File />,
          image: hasImage,
        },
      ];
    if (isQuestion)
      return [
        user("Prepare a report."),
        reply("response", "I can prepare either a summary or the full report."),
      ];
    return [
      user(
        tool && s.state > 0
          ? "Read the thread."
          : "Trace the scroll-anchor regression and prepare a safe production export.",
      ),
      reply(
        "investigation",
        "I found the expansion boundary and will inspect the export command before running it.",
      ),
      { ...reply("activity", ""), activity: Read },
      ...(!tool || state() === 0
        ? [
            reply(
              "notice",
              "The export requires operator approval before it can leave the mock workstation.",
            ),
          ]
        : []),
    ];
  };
  function Inspector() {
    const title = () => (s.id === 35 ? file().label : "chat-thread.ts");
    const close = () => open(false);
    function SidePanel() {
      let closeButton!: HTMLButtonElement;
      onSettled(() => {
        const previous = document.activeElement;
        const escape = (e: KeyboardEvent) => {
          if (e.key === "Escape" && !e.defaultPrevented) {
            e.preventDefault();
            close();
          }
        };
        window.addEventListener("keydown", escape, true);
        closeButton.focus();
        return () => {
          window.removeEventListener("keydown", escape, true);
          if (previous instanceof HTMLElement) previous.focus();
        };
      });
      return (
        <aside class="preview-file-panel" aria-label={title()}>
          <div class="rail-header side-panel__header side-panel__header--occupied">
            <div class="side-panel__header-tabs">
              <span class="tabstrip-tab__label">{title()}</span>
            </div>
            <button
              type="button"
              ref={(el) => (closeButton = el)}
              class="oc-icon-button oc-icon-button--28 rail-header__action"
              aria-label="Close panel"
              onClick={close}
            >
              ×
            </button>
          </div>
          <div class="side-panel__panel">
            <Show
              when={s.id === 35}
              fallback={
                <pre>
                  <code>{details()}</code>
                </pre>
              }
            >
              <div class="chat-text">
                <h1>Attachment fixture</h1>
                <p>A Markdown attachment delivered as a compact card.</p>
              </div>
            </Show>
          </div>
        </aside>
      );
    }
    return (
      <Show when={view()}>
        <Show
          when={!hasImage}
          fallback={
            <Dialog title={title()} onClose={close}>
              <img src={illustration} class="attachment-preview" alt={title()} />
            </Dialog>
          }
        >
          <SidePanel />
        </Show>
      </Show>
    );
  }
  return { messages, Approval, Inspector };
}
