import { createSignal, For, Switch, Match, onSettled } from "solid-js";
import {
  AgentPicker,
  Button,
  CommandList,
  Dialog,
  InputDialog,
  SettingsGroup,
  SettingsRow,
  IconButton,
  PanelHeader,
  type Command,
} from "@openclaw/carapace";
import { makers, roster } from "../roster.ts";
import { draftFile } from "./conversations.ts";
import type { Workspace } from "./workspace.ts";

export function Layers(p: { app: Workspace }) {
  const app = p.app;
  const { hub } = app;
  const pages: Command[] = [
    { id: "sessions", label: "Sessions", icon: "sessions", group: "Pages" },
    { id: "chat", label: "Chat", icon: "messageSquare", group: "Pages" },
    { id: "labs", label: "Labs", icon: "flaskConical", group: "Settings" },
  ];
  const commands = (): Command[] => [
    ...pages,
    ...hub.list().map((s) => ({
      id: "chat:" + s.id,
      label: s.title,
      icon: "messageSquare" as const,
      group: "Sessions",
      kind: "Sessions" as const,
    })),
  ];
  function choose(item: Command) {
    if (item.id === "chat" || item.id === "labs" || item.id === "sessions") app.switchPage(item.id);
    else {
      const session = app.session(item.id.slice(5));
      if (session) app.open(session);
    }
  }
  function Rename() {
    const [text, input] = createSignal(app.current().title);
    return (
      <InputDialog
        title="Rename session"
        value={text()}
        onClose={app.dismiss}
        onInput={input}
        onSubmit={() => app.rename(text())}
      />
    );
  }
  const issues = () => hub.list().filter((x) => x.failed && !x.archived);
  return (
    <Switch>
      <Match when={app.layer() === "search"}>
        <Dialog palette title="Search or start a task…" onClose={app.dismiss}>
          <CommandList
            items={commands()}
            placeholder="Search…"
            empty="No results match your search."
            onChoose={choose}
          />
        </Dialog>
      </Match>
      <Match when={app.layer() === "people"}>
        <Dialog title="People" onClose={app.dismiss}>
          <div class="screen-options">
            <For each={makers}>
              {(person) => (
                <Button
                  kind="ghost"
                  onClick={() => {
                    hub.selectTab("Sessions");
                    hub.byOwner(person.name);
                    hub.search("");
                    hub.filter("");
                    hub.scope(false);
                    app.switchPage("sessions");
                  }}
                >
                  {person.name}
                </Button>
              )}
            </For>
          </div>
        </Dialog>
      </Match>
      <Match when={app.layer() === "agent"}>
        <Dialog title="Switch agent" onClose={app.dismiss}>
          <AgentPicker
            agents={roster}
            label="Agent"
            menuLabel="Agent"
            value={hub.agent()}
            onChange={(v) => {
              app.settingsAgent(v);
              hub.selectTab("Sessions");
              app.switchPage("sessions");
            }}
          />
        </Dialog>
      </Match>
      <Match when={app.layer() === "notifications"}>
        <Dialog title="Notifications" onClose={app.dismiss}>
          <div class="screen-options">
            <For each={issues()} fallback={<p>No notifications</p>}>
              {(s) => (
                <Button kind="ghost" icon="circleAlert" onClick={() => app.open(s)}>
                  {s.title}
                </Button>
              )}
            </For>
          </div>
        </Dialog>
      </Match>
      <Match when={app.layer() === "rename"}>
        <Rename />
      </Match>
      <Match when={app.layer() === "details"}>
        <Dialog
          title="Session details"
          onClose={app.dismiss}
          actions={<Button onClick={app.dismiss}>Done</Button>}
        >
          <SettingsGroup>
            <SettingsRow
              title={app.current().title}
              description={app.current().detail}
              control={app.current().owner.name}
            />
            <SettingsRow title="Last activity" control={app.current().time} />
          </SettingsGroup>
        </Dialog>
      </Match>
    </Switch>
  );
}

export function FilePanel(p: { close: () => void; phone: boolean }) {
  return (
    <Switch>
      <Match when={p.phone}>
        <Dialog title={draftFile.label} onClose={p.close}>
          <pre class="screen-document">{draftFile.text}</pre>
        </Dialog>
      </Match>
      <Match when={!p.phone}>
        <DesktopFile close={p.close} />
      </Match>
    </Switch>
  );
}

function DesktopFile(p: { close: () => void }) {
  let closeButton!: HTMLButtonElement;
  onSettled(() => {
    const previous = document.activeElement;
    const key = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector("[popover]:popover-open,dialog[open]")
      ) {
        event.preventDefault();
        p.close();
      }
    };
    window.addEventListener("keydown", key);
    closeButton.focus();
    return () => {
      window.removeEventListener("keydown", key);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  });
  return (
    <aside class="screen-file" aria-label={draftFile.label}>
      <PanelHeader
        title={draftFile.label}
        icon="fileText"
        actions={
          <IconButton
            ref={(e) => (closeButton = e)}
            icon="x"
            size={28}
            label="Close panel"
            tooltip={false}
            onClick={p.close}
          />
        }
      />
      <pre class="screen-document">{draftFile.text}</pre>
    </aside>
  );
}
