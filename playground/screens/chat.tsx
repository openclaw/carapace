import { Show, createSignal, onSettled } from "solid-js";
import {
  Attachment,
  Button,
  Composer,
  Dialog,
  InlineAlert,
  ModelPicker,
  Transcript,
  ToolRun,
  type Session,
  type Message,
} from "@openclaw/carapace";
import { draftFile, type Conversation } from "./conversations.ts";
import { commands, models } from "./chat-options.ts";

const shortcuts = commands.filter((item) => ["/new", "/status", "/help"].includes(item.value));
export function ChatPage(p: {
  thread: Conversation;
  session: Session;
  newChat: () => void;
  openFile: () => void;
}) {
  const chat = p.thread;
  const [voice, review] = createSignal("");
  const [provider, manage] = createSignal("");
  let root!: HTMLElement;
  let editor!: HTMLTextAreaElement;
  const locked = () => chat.readOnly || !!p.session.archived;
  const disabled = () => locked() || !!chat.failure();
  function submit(value: string) {
    if (disabled()) return;
    if (value === "/new" && !chat.file()) {
      chat.draft.text = "";
      p.newChat();
      return;
    }
    chat.send(value);
  }
  function draft(e: InputEvent) {
    if (e.target === editor) chat.draft.text = editor.value;
  }
  function messages(): Message[] {
    const rows: Message[] = chat.items().map((item) => {
      if (item.tool)
        return {
          ...item,
          activity: () => (
            <ToolRun
              verb="Read"
              file={draftFile.label}
              path={draftFile.label}
              status={item.tool ?? "ready"}
              details={draftFile.text}
              onOpen={p.openFile}
            />
          ),
        };
      if (item.file)
        return { ...item, attachment: <Attachment file={draftFile} onOpen={p.openFile} /> };
      return item;
    });
    const failed = chat.failure();
    if (failed || chat.stopped()) {
      rows.push({
        id: "send-state",
        author: p.session.owner,
        body: "",
        activity: () => (
          <div class="chat-result">
            <Show when={failed} fallback={<span role="status">Response stopped</span>}>
              <InlineAlert
                tone="danger"
                action={
                  <Button size="sm" disabled={locked()} onClick={chat.retry}>
                    Retry
                  </Button>
                }
              >
                Message not sent. Try again.
              </InlineAlert>
            </Show>
          </div>
        ),
      });
    }
    return rows;
  }
  onSettled(() => {
    chat.start();
    const log = root.querySelector(".chat-thread"),
      content = root.querySelector(".chat-thread-inner");
    if (!log || !content) return;
    let follow = true;
    const check = () => {
      follow = log.scrollHeight - log.clientHeight - log.scrollTop < 32;
    };
    const bottom = () => {
      if (follow) log.scrollTop = log.scrollHeight;
    };
    const observer = new ResizeObserver(bottom);
    observer.observe(content);
    observer.observe(log);
    log.addEventListener("scroll", check);
    bottom();
    return () => {
      observer.disconnect();
      log.removeEventListener("scroll", check);
    };
  });
  return (
    <section class="chat" ref={(el) => (root = el)} onInput={draft}>
      <div class="chat-main__conversation-frame">
        <div class="chat-main__conversation">
          <Transcript
            label="Chat"
            messages={messages()}
            onReply={
              disabled()
                ? undefined
                : (m) => {
                    chat.quote(m.body);
                    editor.focus();
                  }
            }
          />
          <Composer
            placeholder={"Message " + p.session.owner.name}
            initial={chat.draft.text}
            limit={2000}
            disabled={disabled()}
            disabledReason={
              locked()
                ? "You need permission to send messages in this session."
                : "Retry the failed message to continue."
            }
            suggestions={shortcuts}
            onAttach={() => chat.attach(true)}
            onDetach={() => chat.attach(false)}
            file={chat.file() ? draftFile : undefined}
            reply={chat.reply()}
            onCancelReply={() => chat.quote(undefined)}
            focusRef={(el) => (editor = el)}
            model={
              <ModelPicker
                label="Chat model"
                disabled={disabled()}
                models={models}
                value={chat.model()}
                onManage={manage}
                onChange={chat.pick}
              />
            }
            context="0 of 200k (0%)"
            permission={chat.permission()}
            onPermission={chat.allow}
            effort={chat.effort()}
            onEffort={chat.changeEffort}
            onVoice={
              disabled()
                ? undefined
                : (kind) => review(kind === "talk" ? "Voice mode" : "Dictation")
            }
            sending={chat.sending()}
            onCancel={chat.stop}
            onSubmit={submit}
          />
          <Show when={provider()}>
            <Dialog title={provider() + " models"} onClose={() => manage("")}>
              <div class="screen-options">
                {models
                  .filter((m) => m.provider === provider())
                  .map((m) => (
                    <Button
                      kind="ghost"
                      onClick={() => {
                        chat.pick(m.value);
                        manage("");
                      }}
                    >
                      {m.label}
                    </Button>
                  ))}
              </div>
            </Dialog>
          </Show>
          <Show when={voice()}>
            <Dialog
              title={voice()}
              onClose={() => review("")}
              actions={
                <>
                  <Button onClick={() => review("")}>Cancel</Button>
                  <Button
                    kind="primary"
                    onClick={() => {
                      const value = "What still needs review?";
                      editor.setRangeText(value, editor.selectionStart, editor.selectionEnd, "end");
                      editor.dispatchEvent(new Event("input", { bubbles: true }));
                      review("");
                    }}
                  >
                    Insert transcript
                  </Button>
                </>
              }
            >
              <p>This preview uses a sample transcript and never accesses the microphone.</p>
              <blockquote>What still needs review?</blockquote>
            </Dialog>
          </Show>
        </div>
      </div>
    </section>
  );
}
