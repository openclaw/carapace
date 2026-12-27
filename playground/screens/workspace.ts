import { createMemo, createSignal, onCleanup, onSettled } from "solid-js";
import { applyTheme, type Session, type Mode } from "@openclaw/carapace";
import { dayGroup, sessionData } from "./session-data.ts";
import { roster } from "../roster.ts";
import { createSessionHub } from "../sessions.tsx";
import { createConversations } from "./conversations.ts";
import { createLabSettings } from "./labs.tsx";
import { readRoute, routeFor, sameWindowOrigin, type Screen } from "./routes.ts";

export type Layer =
  | "navigation"
  | "search"
  | "people"
  | "file"
  | "notifications"
  | "rename"
  | "details"
  | "agent";
export function createWorkspace() {
  const initial = readRoute(location.hash);
  const [route, update] = createSignal(initial);
  const [layer, present] = createSignal<Layer>();
  const [compact, collapse] = createSignal(false);
  const [mode, appearance] = createSignal<Mode>(initial.mode);
  const hub = createSessionHub(undefined, initial.scenario === "empty" ? [] : sessionData);
  const [failure, unavailable] = createSignal(initial.scenario === "offline");
  const [loading, pending] = createSignal(false);
  let recovery: number | undefined;
  const retry = () => {
    pending(true);
    recovery = window.setTimeout(() => {
      unavailable(false);
      pending(false);
    }, 650);
  };
  onCleanup(() => clearTimeout(recovery));
  const labs = createLabSettings(initial.screen === "labs" ? initial.scenario : "default");
  const main: Session = { id: "main", owner: roster[3].person, title: "Molty", time: "now" };
  const session = (id: string) =>
    hub.list().find((s) => s.id === id) ??
    hub
      .list()
      .flatMap((s) => s.children ?? [])
      .find((s) => s.id === id);
  const current = createMemo(() => session(route().session || "main") ?? main);
  const screen = () => route().screen;
  const [lastChat, last] = createSignal(initial.session);
  const dismiss = () => present(undefined);
  const announce = () => {
    const hash = routeFor({ ...route(), mode: mode() });
    if (location.hash !== hash) history.replaceState(null, "", hash);
    if (parent !== window)
      parent.postMessage(
        { type: "carapace-location", hash },
        location.protocol === "file:" ? "*" : location.origin,
      );
  };
  const move = (next: Screen, id = "", push = true) => {
    const repeatInitial =
      next === initial.screen &&
      (next !== "chat" || (initial.session || "main") === (id || "main"));
    const destination = {
      screen: next,
      session: next === "chat" ? id : "",
      mode: mode(),
      scenario: repeatInitial ? initial.scenario : "default",
    };
    dismiss();
    if (next === "chat") last(id);
    const hash = routeFor(destination);
    if (push && parent === window && location.hash !== hash) history.pushState(null, "", hash);
    update(destination);
    queueMicrotask(announce);
  };
  const switchPage = (next: Screen) => {
    if (next === "sessions" && screen() === "sessions") hub.selectTab("Sessions");
    const id = lastChat();
    move(next, next === "chat" && session(id) ? id : "");
  };
  const unfiltered = () => {
    hub.search("");
    hub.byOwner("");
    hub.filter("");
    hub.changeStatus("Active");
    hub.selectTab("Sessions");
    hub.scope(false);
  };
  function open(item: Session) {
    hub.setList((a) =>
      a.map((x) => (x.id === item.id ? { ...x, unread: false, viewerUnread: false } : x)),
    );
    move("chat", item.id);
  }
  function newChat() {
    const who = roster.find((x) => x.value === hub.agent() && x.value !== "all") ?? roster[3];
    const id = "local-" + crypto.randomUUID();
    const item = { id, title: "New session", owner: who.person, time: "now" };
    hub.setList((old) => [item, ...old]);
    unfiltered();
    move("chat", id);
  }
  function link(item: Session) {
    const url = new URL(location.href);
    url.hash = routeFor({ screen: "chat", session: item.id, mode: mode(), scenario: "default" });
    return url.href;
  }
  function rename(name: string) {
    const target = current();
    if (!name.trim() || !session(target.id)) return;
    hub.setList((a) => a.map((s) => (s.id === target.id ? { ...s, title: name.trim() } : s)));
    dismiss();
  }
  const threads = createConversations((id, subject) => {
    hub.setList((list) =>
      list.map((item) =>
        item.id === id
          ? {
              ...item,
              title: subject || item.title,
              time: "now",
              unread: screen() !== "chat" || current().id !== id,
            }
          : item,
      ),
    );
  });
  const toggleTheme = (next: Mode) => {
    appearance(next);
    applyTheme(document.documentElement, "claw", next);
    queueMicrotask(announce);
  };
  function settingsAgent(value: string) {
    hub.choose(value);
    hub.scope(value !== "all");
  }
  function search() {
    present("search");
  }
  const sessions = {
    hub,
    open,
    newChat,
    link,
    search,
    groupByDate: dayGroup,
    canShare: (s: Session) => sessionData.some((seed) => seed.id === s.id),
  };
  onSettled(() => {
    const navigate = () => {
      const next = readRoute(location.hash);
      toggleTheme(next.mode);
      move(next.screen, next.session, false);
    };
    const message = (event: MessageEvent) => {
      if (event.source !== parent || !sameWindowOrigin(event)) return;
      const data = event.data;
      if (data?.type === "carapace-navigate" && typeof data.hash === "string") {
        const next = readRoute(data.hash);
        if (next.mode !== mode()) toggleTheme(next.mode);
        if (next.screen !== screen() || next.session !== route().session)
          move(next.screen, next.session, false);
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || document.querySelector("dialog[open]")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search();
      }
    };
    window.addEventListener("hashchange", navigate);
    window.addEventListener("message", message);
    window.addEventListener("keydown", key);
    announce();
    return () => {
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("message", message);
      window.removeEventListener("keydown", key);
    };
  });
  return {
    route,
    screen,
    mode,
    layer,
    present,
    dismiss,
    compact,
    collapse,
    switchPage,
    newChat,
    open,
    search,
    rename,
    hub,
    labs,
    threads,
    sessions,
    current,
    session,
    failure,
    loading,
    retry,
    settingsAgent,
    toggleTheme,
  };
}
export type Workspace = ReturnType<typeof createWorkspace>;
