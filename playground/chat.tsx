import { activityScene } from "./chat-activity.tsx";
import { onSettled, Show, createSignal } from "solid-js";
import {
  Transcript,
  ExpiredApproval,
  ModelPicker,
  Composer,
  Button,
  Dialog,
  SettingsRow,
  SettingsGroup,
  type Message,
} from "@openclaw/carapace";
import { roster } from "./roster.ts";
import { people, longTitle, longText } from "./data.ts";
import type { Scenario } from "./scenario.ts";
import { models, commands } from "./screens/chat-options.ts";
export function ChatScene(p: { s: Scenario }) {
  const scene = p.s.id,
    state = p.s.state;
  if (scene === 34 && state === 1)
    return (
      <div class="expired-approval-sample">
        <ExpiredApproval
          session="Release notes"
          action={p.s.long ? longTitle : "openclaw export --target production"}
        />
      </div>
    );
  const extra = scene >= 33 && scene <= 35 ? activityScene(p.s) : undefined;
  const code = scene === 32 && state === 1;
  const stream = scene === 32 && state === 2;
  const initialPicker = scene === 29;
  const suggestions = scene === 31 && state === 1;
  const answer = code
    ? "Here is a small example."
    : stream
      ? "I grouped the release notes by theme. The navigation update is ready to review."
      : "The current state is available in the session controls.";
  const [len, progress] = createSignal(stream ? 4 : answer.length);
  const [playing, play] = createSignal(stream);
  const [attached, attach] = createSignal(scene === 31 && state === 2);
  const [sent, append] = createSignal<Message[]>([]);
  const [reply, quote] = createSignal<Message>();
  const [sending, wait] = createSignal(false);
  const [voice, showVoice] = createSignal("");
  const [model, select] = createSignal("mini");
  const [emptyCatalog, setEmpty] = createSignal(initialPicker && state === 2);
  const [setup, showSetup] = createSignal(false);
  const readOnly = scene === 31 && state === 3;
  const [effort, change] = createSignal("Medium");
  const [permission, allow] = createSignal("Default");
  const [manage, view] = createSignal("");
  let timer: number | undefined,
    sendTimer: number | undefined,
    editor: HTMLTextAreaElement | undefined;
  function start() {
    clearInterval(timer);
    progress(answer.indexOf(".") + 1);
    play(true);
    const startChunk = performance.now();
    timer = window.setInterval(() => {
      if (performance.now() - startChunk < 2600) return;
      if (len() >= answer.length) {
        clearInterval(timer);
        play(false);
        return;
      }
      progress((n) => Math.min(answer.length, n + 1));
    }, 52);
  }
  function cancel() {
    if (stream && playing()) {
      clearInterval(timer);
      play(false);
      return;
    }
    clearTimeout(sendTimer);
    wait(false);
  }
  onSettled(() => {
    if (stream) start();
    return () => {
      clearInterval(timer);
      clearTimeout(sendTimer);
    };
  });
  const messages = (): Message[] =>
    extra
      ? [...extra.messages(), ...sent()]
      : [
          {
            id: "question",
            mine: true,
            author: people[0],
            time: "May 22",
            body: p.s.long
              ? longTitle
              : code
                ? "Show me the code."
                : stream
                  ? "Can you organize the release notes?"
                  : "Inspect this session.",
          },
          {
            id: "answer",
            author: roster[3].person,
            time: "May 22",
            body: answer.slice(0, len()),
            pending: playing(),
            code: code ? 'const sections = ["Navigation", "Appearance", "Sessions"]' : undefined,
            language: code ? "ts" : undefined,
            highlighted: code ? (
              <>
                <span class="hljs-keyword">const</span> sections = [
                <span class="hljs-string">"Navigation"</span>,{" "}
                <span class="hljs-string">"Appearance"</span>,{" "}
                <span class="hljs-string">"Sessions"</span>]
              </>
            ) : undefined,
          },
          ...sent(),
        ];
  function submit(value: string) {
    const body = [value, attached() ? "Release notes.md" : ""].filter(Boolean).join(" · ");
    append((a) => [
      ...a,
      {
        id: String(a.length + 2),
        author: people[0],
        mine: true,
        body,
        time: "Now",
        quote: reply()?.body,
      },
    ]);
    quote(undefined);
    attach(false);
    wait(true);
    sendTimer = window.setTimeout(() => {
      append((a) => [
        ...a,
        {
          id: String(a.length + 2),
          author: roster[3].person,
          body: "Message kept in this preview.",
          time: "Now",
        },
      ]);
      wait(false);
    }, 520);
  }
  return (
    <section class="chat">
      <div class="chat-main__conversation-frame">
        <div class="chat-main__conversation">
          <Transcript
            label="Chat"
            messages={messages()}
            onReply={(m) => {
              quote(m);
              editor?.focus();
            }}
          />
          <Show when={stream}>
            <div class="demo-playback">
              <Button
                size="sm"
                onClick={() => {
                  if (playing()) {
                    clearInterval(timer);
                    play(false);
                  } else start();
                }}
              >
                {playing() ? "Pause" : "Replay"}
              </Button>
            </div>
          </Show>
          <Composer
            approval={extra && scene === 34 && state !== 2 ? <extra.Approval /> : undefined}
            question={extra && scene === 34 && state === 2 ? <extra.Approval /> : undefined}
            placeholder="Message Molty"
            limit={p.s.long ? 120 : 2000}
            initial={suggestions ? "/" : p.s.long ? longText : ""}
            active={initialPicker}
            disabled={readOnly}
            disabledReason={
              readOnly ? "You need permission to send messages in this session." : undefined
            }
            suggestions={commands}
            onAttach={() => attach(true)}
            onDetach={() => attach(false)}
            file={attached() ? { label: "Release notes.md", size: "12 KB" } : undefined}
            reply={reply()?.body}
            onCancelReply={() => quote(undefined)}
            focusRef={(el) => (editor = el)}
            context="0 of 200k (0%)"
            model={
              <ModelPicker
                value={emptyCatalog() ? null : model()}
                disabled={readOnly}
                onSetup={() => showSetup(true)}
                label="Chat model"
                models={
                  emptyCatalog()
                    ? []
                    : initialPicker && state === 1
                      ? models
                          .filter((m) => ["gpt", "mini"].includes(m.value))
                          .map((m) => ({
                            ...m,
                            context: undefined,
                            access: undefined,
                            disabled: m.value === "gpt",
                            disabledReason: m.value === "gpt" ? "Sign-in needed" : undefined,
                          }))
                      : models
                }
                initialOpen={initialPicker && state !== 2}
                onManage={(v) => view(v)}
                onChange={(v) => select(v)}
              />
            }
            permission={permission()}
            onPermission={(v) => allow(v)}
            effort={effort()}
            onEffort={emptyCatalog() ? undefined : (v) => change(v)}
            onVoice={(kind) => showVoice(kind === "talk" ? "Voice mode" : "Dictation")}
            sending={sending() || playing()}
            onCancel={cancel}
            onSubmit={submit}
          />
          <Show when={voice()}>
            <Dialog title={voice()} onClose={() => showVoice("")}>
              <p>Audio input is unavailable in this offline preview.</p>
              <Button onClick={() => showVoice("")}>Close</Button>
            </Dialog>
          </Show>
          <Show when={setup()}>
            <Dialog title="Set up a model" onClose={() => showSetup(false)}>
              <SettingsGroup>
                <SettingsRow
                  title="Preview catalog"
                  description="Enable the sample models in this tab. No account is needed."
                  control={
                    <Button
                      size="sm"
                      onClick={() => {
                        setEmpty(false);
                        showSetup(false);
                      }}
                    >
                      Use sample models
                    </Button>
                  }
                />
              </SettingsGroup>
            </Dialog>
          </Show>
          <Show when={manage()}>
            <Dialog title="Provider settings" onClose={() => view("")}>
              <SettingsGroup>
                <SettingsRow
                  title={manage()}
                  description="Preview catalog"
                  control={models.filter((m) => m.provider === manage()).length + " models"}
                />
              </SettingsGroup>
            </Dialog>
          </Show>
        </div>
      </div>
      {extra ? <extra.Inspector /> : null}
    </section>
  );
}
