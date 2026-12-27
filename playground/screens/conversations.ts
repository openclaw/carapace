import { createSignal, onCleanup } from "solid-js";
import type { Message, Session } from "@openclaw/carapace";
import { people } from "../data.ts";

const fileText =
  "# Release notes\n\n- Add search and group filters to Sessions.\n- Keep replies and attachments together in Chat.\n- Let people retry a failed settings change.\n";
export const draftFile = {
  label: "Release notes.md",
  size: new TextEncoder().encode(fileText).length + " B",
  text: fileText,
  href: "data:text/markdown;charset=utf-8," + encodeURIComponent(fileText),
};
type Entry = Pick<Message, "id" | "author" | "mine" | "time" | "body" | "quote" | "pending"> & {
  file?: boolean;
  tool?: "ready" | "active";
};
type UserEntry = Entry & { mine: true };
const summary =
  "The release covers three changes. Sessions gains search filters, Chat keeps attachments with replies, and Labs can retry a failed save.";
function historyFor(session: Session, scenario: string): Entry[] {
  const mine = { mine: true, author: people[0], id: "prompt", time: "10:06" };
  const answer = { author: session.owner, id: "answer", time: "10:07" };
  if (scenario === "file")
    return [
      { ...mine, body: "Group these changes by area.", file: true },
      { ...answer, id: "read", body: "", tool: "ready" },
      { ...answer, body: summary },
    ];
  if (scenario === "stream") return [{ ...mine, body: "Summarize the new release.", file: true }];
  if (scenario === "error") return [{ ...mine, body: "What still needs review?" }];
  if (session.id === "main")
    return [
      { ...mine, body: "Inspect this session." },
      { ...answer, body: "The current state is available in the session controls." },
    ];
  if (session.id === "family")
    return [
      { ...mine, body: "Which Lisbon plans are still open?" },
      {
        ...answer,
        body: "The flights are booked. We still need to choose between the apartment in Graça and the two rooms in Alfama.",
      },
      {
        ...mine,
        id: "follow-up",
        time: "10:12",
        body: "Add dinner for Saturday. Somewhere we can walk to.",
      },
      {
        ...answer,
        id: "next",
        time: "10:13",
        body: "I’ll keep the search close to the apartment. How many people should I plan for?",
      },
    ];
  if (session.id === "briefing")
    return [
      { ...mine, body: "What’s on the agenda today?" },
      {
        ...answer,
        body: "The design review starts at 10. The draft release notes and the accessibility checklist are ready for review.",
      },
    ];
  if (session.id === "inventory")
    return [
      { ...mine, body: "Where should we start the review?" },
      {
        ...answer,
        body: "Start with the session menu on mobile. Then check the agent picker, the composer, and the retry action in Labs.",
      },
    ];
  if (session.time === "now") return [];
  return [
    { ...mine, body: session.title },
    {
      ...answer,
      body: "I’ve put the key decisions and the open questions together. Which part would you like to review first?",
    },
  ];
}

function thread(
  session: Session,
  scenario: string,
  onUpdate: (id: string, subject?: string) => void,
) {
  const [items, set] = createSignal<Entry[]>(historyFor(session, scenario));
  const [sending, setSending] = createSignal(false);
  const [failure, setFailure] = createSignal<UserEntry | undefined>(
    scenario === "error"
      ? {
          id: "prompt",
          mine: true,
          author: people[0],
          body: "What still needs review?",
          time: "10:06",
        }
      : undefined,
  );
  const [stopped, setStopped] = createSignal(false);
  const [file, attach] = createSignal(false);
  const [reply, quote] = createSignal<string>();
  const [model, pick] = createSignal("mini");
  const [effort, changeEffort] = createSignal("Medium");
  const [permission, allow] = createSignal("Default");
  const readOnly = scenario === "readonly";
  let timer: number | undefined;
  let sequence = 0;
  const draft = { text: "" };
  const key = () => "entry-" + ++sequence;
  const answer = (message: UserEntry) => {
    const body = message.file
      ? summary
      : message.body === "/status"
        ? "This conversation belongs to " +
          session.owner.name +
          ". You’re using a local session with no connection to a Gateway."
        : message.body === "/help"
          ? "Use /status to check this session, /new to start another one, or attach the sample release notes to try a file review."
          : session.id === "family"
            ? "For Saturday, I’d start in Alfama. I can narrow down the dinner options once you have a time and a budget."
            : "The next review covers the mobile menu, keyboard navigation, and the error message shown when a save fails.";
    const incoming: Entry = {
      id: key(),
      author: session.owner,
      body: "",
      time: "Now",
      pending: true,
    };
    const reading: Entry = { id: key(), author: session.owner, body: "", tool: "active" };
    setFailure(undefined);
    setStopped(false);
    setSending(true);
    if (message.file) set((a) => [...a, reading]);
    const begin = () => {
      let n = 0;
      set((a) => [
        ...a.map((v) => (v === reading ? { ...v, tool: "ready" as const } : v)),
        incoming,
      ]);
      timer = window.setInterval(() => {
        n = Math.min(body.length, n + 3);
        const pending = n < body.length;
        set((a) =>
          a.map((v) => (v.id === incoming.id ? { ...v, body: body.slice(0, n), pending } : v)),
        );
        if (!pending) {
          clearInterval(timer);
          setSending(false);
          onUpdate(session.id);
        }
      }, 68);
    };
    timer = window.setTimeout(begin, message.file ? 1150 : 290);
  };
  function send(value: string) {
    if (readOnly || failure() || sending() || (!value && !file())) return;
    const entry: UserEntry = {
      id: key(),
      mine: true,
      author: people[0],
      body: value,
      quote: reply(),
      file: file(),
      time: "Now",
    };
    draft.text = "";
    attach(false);
    quote(undefined);
    onUpdate(session.id, items().length ? undefined : (value || draftFile.label).slice(0, 74));
    set((a) => [...a, entry]);
    answer(entry);
  }
  function stop() {
    clearTimeout(timer);
    set((a) =>
      a
        .filter((v) => v.tool !== "active" && (!v.pending || v.body))
        .map((v) => (v.pending ? { ...v, pending: false } : v)),
    );
    setSending(false);
    setStopped(true);
  }
  const retry = () => {
    const previous = failure();
    if (previous && !readOnly && !sending()) answer(previous);
  };
  return {
    items,
    sending,
    failure,
    stopped,
    readOnly,
    draft,
    file,
    attach,
    reply,
    quote,
    model,
    pick,
    effort,
    changeEffort,
    permission,
    allow,
    send,
    stop,
    retry,
    start: () => {
      if (scenario === "stream" && sequence === 0)
        answer({
          id: "prompt",
          mine: true,
          author: people[0],
          body: "Summarize the new release.",
          file: true,
        });
    },
    dispose: () => clearTimeout(timer),
  };
}
export type Conversation = ReturnType<typeof thread>;
export function createConversations(onUpdate: (id: string, subject?: string) => void) {
  const byId = new Map<string, Conversation>();
  onCleanup(() => byId.forEach((t) => t.dispose()));
  return (session: Session, scenario: string) => {
    const previous = byId.get(session.id);
    if (previous) return previous;
    const value = thread(session, scenario, onUpdate);
    byId.set(session.id, value);
    return value;
  };
}
