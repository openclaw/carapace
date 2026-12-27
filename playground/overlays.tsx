import { Show, createSignal, onSettled } from "solid-js";
import { Button, CommandList, Dialog, InputDialog, Kbd, type Command } from "@openclaw/carapace";
import { longTitle } from "./data.ts";
import { hubSessions } from "./roster.ts";
import type { Scenario } from "./scenario.ts";
import { listen } from "../src/lib/reactive/listener.ts";

const pages: Command[] = [
  { id: "new", label: "New session", icon: "plus" },
  { id: "sessions", label: "Sessions", icon: "messageCircle" },
  {
    id: "meetings",
    label: "Meetings",
    description: "Meeting notes and transcripts across this gateway.",
    icon: "mic",
  },
  { id: "automations", label: "Automations", icon: "automations" },
  { id: "skills", label: "Skills", icon: "sparkles" },
  { id: "plugins", label: "Plugins", icon: "plug" },
  { id: "apps", label: "Apps", icon: "layoutGrid" },
  { id: "settings", label: "Settings", icon: "settings" },
  { id: "agents", label: "Agents", icon: "bot" },
  { id: "desktop", label: "Desktop", icon: "monitor" },
  { id: "ask", label: "Ask OpenClaw", icon: "messageSquare" },
  {
    id: "verbose",
    label: "/verbose",
    group: "Search",
    description: "Toggle verbose mode.",
    icon: "terminal",
  },
];
export function RenameDemo(p: { s: Scenario }) {
  const sheet = p.s.state === 1;
  const [open, show] = createSignal(!sheet);
  const label = sheet ? "Rename project" : "Rename session";
  const [name, setName] = createSignal(
    sheet ? "Release notes" : p.s.long || p.s.state === 2 ? longTitle : hubSessions[0].title,
  );
  const [draft, change] = createSignal(name());
  let trigger: HTMLButtonElement | undefined;
  function submit() {
    if (!draft().trim()) return;
    setName(draft().trim());
    show(false);
  }
  return (
    <div class="cp-stack">
      <Button
        ref={(el) => (trigger = el)}
        onClick={() => {
          change(name());
          show(true);
        }}
        icon="edit"
      >
        {label}
      </Button>
      <small role="status">{name()}</small>
      <Show when={open()}>
        <InputDialog
          title={label}
          sheet={sheet}
          fieldLabel={sheet ? "Project name" : undefined}
          confirm={sheet ? "Rename" : undefined}
          returnFocus={trigger}
          value={draft()}
          onInput={change}
          onClose={() => show(false)}
          onSubmit={submit}
        />
      </Show>
    </div>
  );
}
export function PaletteDemo(p: { s: Scenario }) {
  const [open, show] = createSignal(p.s.state !== 1);
  const [result, notify] = createSignal("");
  let trigger: HTMLButtonElement | undefined;
  const done = (text: string) => {
    show(false);
    notify(text);
  };
  onSettled(() =>
    listen(document, "keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show(!open());
      }
    }),
  );
  return (
    <div class="cp-stack">
      <Button ref={(node) => (trigger = node)} icon="search" onClick={() => show(true)}>
        Search commands <Kbd keys={["⌘", "K"]} always />
      </Button>
      <Show when={result()}>
        <span role="status">{result()}</span>
      </Show>
      <Show when={open()}>
        <Dialog
          palette
          title="Search or start a task…"
          returnFocus={trigger}
          onClose={() => show(false)}
        >
          <CommandList
            items={pages}
            placeholder="Search…"
            empty="No results match your search."
            initial={p.s.state === 2 ? "without-results" : ""}
            onChoose={(item) => done("Selected · " + item.label)}
            onCompose={(text) => done("Draft · " + text)}
          />
        </Dialog>
      </Show>
    </div>
  );
}
