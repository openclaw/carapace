import "@openclaw/carapace/styles.css";
import { Show, Match, Switch, createSignal, onSettled } from "solid-js";
import { render } from "@solidjs/web";
import {
  applyTheme,
  Button,
  IconButton,
  Icon,
  Menu,
  InlineAlert,
  SettingsLoadingSkeleton,
  createPhoneSheetLayout,
} from "@openclaw/carapace";
import { SessionScene } from "../sessions.tsx";
import { ChatPage } from "./chat.tsx";
import { Navigation } from "./navigation.tsx";
import { LabsPage } from "./labs.tsx";
import { FilePanel, Layers } from "./layers.tsx";
import { createWorkspace, type Workspace } from "./workspace.ts";
import "./screens.css";

function Header(p: { app: Workspace; mobile: boolean; phone: boolean }) {
  const app = p.app;
  const chat = () => app.screen() === "chat";
  const title = () =>
    chat() ? app.current().owner.name : app.screen() === "labs" ? "Labs" : app.hub.active();
  const expand = () => (p.mobile ? app.present("navigation") : app.collapse(false));
  const canRename = () =>
    app.hub.list().some((s) => s.id === app.current().id && !s.archived) &&
    app.route().scenario !== "readonly";
  const menu = () => (
    <Menu
      id="chat-header-menu"
      placement="bottom-end"
      label="Session menu"
      trigger={<Icon name="moreHorizontal" />}
      triggerClass="oc-icon-button oc-icon-button--32"
      items={[
        { id: "details", label: "Session details", icon: <Icon name="info" /> },
        { id: "rename", label: "Rename…", icon: <Icon name="edit" />, disabled: !canRename() },
        { id: "new", label: "New session", icon: <Icon name="plus" /> },
        { id: "sessions", label: "All sessions", icon: <Icon name="sessions" /> },
        { id: "labs", label: "Settings · Labs", icon: <Icon name="flaskConical" /> },
      ]}
      onSelect={({ id }) => {
        if (id === "new") app.newChat();
        if (id === "rename" || id === "details") app.present(id);
        if (id === "sessions" || id === "labs") app.switchPage(id);
      }}
    />
  );
  return (
    <header class={["screen-top", { "screen-top--chat": chat() }]}>
      <Show when={p.mobile || app.compact()}>
        <IconButton class="screen-toggle" label="Expand sidebar" icon="menu" onClick={expand} />
      </Show>
      <Show
        when={chat()}
        fallback={
          <strong class="screen-top-title">
            <Show
              when={p.phone}
              fallback={
                <>
                  <Icon name="lobster" />
                  OpenClaw
                </>
              }
            >
              {title()}
            </Show>
          </strong>
        }
      >
        <strong class="screen-title">{title()}</strong>
        <Show when={!p.mobile}>{menu()}</Show>
      </Show>
      <div class="screen-tools">
        <Show
          when={!chat()}
          fallback={
            <>
              <Show when={!p.mobile}>
                <IconButton icon="search" label="Search chats" onClick={app.search} />
                <IconButton
                  icon="slidersHorizontal"
                  label="Settings"
                  onClick={() => app.switchPage("labs")}
                />
              </Show>
              <IconButton
                icon="panelRightOpen"
                label="Session details"
                onClick={() => app.present("details")}
              />
              <Show when={p.mobile}>{menu()}</Show>
            </>
          }
        >
          <Show when={p.phone || app.screen() === "sessions"}>
            <IconButton
              class={p.phone ? undefined : "screen-new"}
              label="Start new chat"
              icon={p.phone ? "messageSquarePlus" : "plus"}
              onClick={app.newChat}
            />
          </Show>
          <IconButton label="Search chats" icon="search" onClick={app.search} />
        </Show>
      </div>
    </header>
  );
}
function Screens() {
  const app = createWorkspace();
  applyTheme(document.documentElement, "claw", app.mode());
  const phone = createPhoneSheetLayout();
  const media = window.matchMedia("(max-width: 900px)");
  const [mobile, resize] = createSignal(media.matches);
  onSettled(() => {
    const change = () => {
      resize(media.matches);
      if (app.layer() === "navigation") app.dismiss();
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  });
  const chat = () => app.screen() === "chat";
  const labs = () => app.screen() === "labs";
  const missing = () => app.route().session && !app.session(app.route().session);
  const top = () => mobile() || chat() || app.compact();
  return (
    <div
      class={[
        "screen-shell",
        {
          "shell--settings": labs(),
          "shell--mobile-nav": mobile(),
          "shell--floating-header": phone(),
          "screen-shell--compact": app.compact(),
        },
      ]}
      data-screen={app.screen()}
    >
      <Navigation app={app} mobile={mobile()} />
      <div class="screen-body">
        <Show when={top()}>
          <Header app={app} mobile={mobile()} phone={phone()} />
        </Show>
        <main
          class={[
            "content",
            {
              "content--settings-page content--settings-workspace": labs(),
              "content--chat content--workbench": chat(),
            },
          ]}
        >
          <Switch>
            <Match when={app.screen() === "sessions"}>
              <Show
                when={!app.failure()}
                fallback={
                  <div class="screen-load">
                    <Show
                      when={app.loading()}
                      fallback={
                        <InlineAlert
                          tone="danger"
                          action={<Button onClick={app.retry}>Retry</Button>}
                        >
                          Unable to load sessions.
                        </InlineAlert>
                      }
                    >
                      <SettingsLoadingSkeleton label="Loading sessions" rows={6} />
                    </Show>
                  </div>
                }
              >
                <SessionScene workspace={app.sessions} />
              </Show>
            </Match>
            <Match when={chat()}>
              <Show
                when={!missing()}
                fallback={
                  <div class="screen-load">
                    <InlineAlert
                      tone="warning"
                      action={<Button onClick={() => app.switchPage("sessions")}>Sessions</Button>}
                    >
                      This session is no longer available in this preview.
                    </InlineAlert>
                  </div>
                }
              >
                <Show when={app.current().id} keyed>
                  {(_id) => (
                    <ChatPage
                      session={app.current()}
                      thread={app.threads(app.current(), app.route().scenario)}
                      newChat={app.newChat}
                      openFile={() => app.present("file")}
                    />
                  )}
                </Show>
              </Show>
            </Match>
            <Match when={labs()}>
              <LabsPage owner={app.labs} />
            </Match>
          </Switch>
        </main>
      </div>
      <Show when={app.layer() === "file"}>
        <FilePanel phone={phone()} close={app.dismiss} />
      </Show>
      <Layers app={app} />
    </div>
  );
}
render(() => <Screens />, document.getElementById("root")!);
