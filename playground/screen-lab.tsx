import { For, Show, createEffect, createSignal, onSettled } from "solid-js";
import { Icon } from "@openclaw/carapace";
import {
  screens,
  screenNames,
  scenarios,
  readRoute,
  routeFor,
  sameWindowOrigin,
  type LocationState,
} from "./screens/routes.ts";
import "./screen-lab.css";

export const describeScreen = (v: LocationState) =>
  Object.entries(scenarios[v.screen]).find(([value]) => v.scenario === value)?.[1] ?? "Padrão";
export const screenURL = (v: LocationState, width: number) =>
  routeFor(v) + (width ? "&w=" + width : "");
export function ScreenLab(p: {
  active: boolean;
  route: LocationState;
  width: number;
  run: number;
  set: (route: LocationState, width: number, restart?: boolean) => void;
}) {
  let frame!: HTMLIFrameElement, stage!: HTMLElement;
  const [room, available] = createSignal({ w: 0, h: 0 });
  const initial = routeFor(p.route);
  const [src, load] = createSignal("./screens.html" + initial);
  const base = () => routeFor(p.route);
  const height = () => (p.width > 820 ? 900 : p.width > 430 ? 1024 : 844);
  const fit = () =>
    p.width && room().w ? Math.min(1, (room().w - 24) / p.width, (room().h - 24) / height()) : 1;
  const precise = () => !!p.width && !!room().w;
  let run = p.run;
  const temporary = () => p.route.session.startsWith("local-");
  const reset = () => p.set(temporary() ? { ...p.route, session: "" } : p.route, p.width, true);
  const send = (hash: string) => {
    frame.contentWindow?.postMessage(
      { type: "carapace-navigate", hash },
      location.protocol === "file:" ? "*" : location.origin,
    );
  };
  createEffect(
    () => [base(), p.run] as const,
    ([hash, next]) => {
      if (run !== next) {
        run = next;
        load("./screens.html?run=" + next + hash);
      } else send(hash);
    },
  );
  onSettled(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      available({ w: Math.floor(width), h: Math.floor(height) });
    });
    observer.observe(stage);
    const receive = (e: MessageEvent) => {
      if (
        !p.active ||
        !sameWindowOrigin(e) ||
        e.source !== frame.contentWindow ||
        e.data?.type !== "carapace-location" ||
        typeof e.data.hash !== "string"
      )
        return;
      const route = readRoute(e.data.hash);
      if (base() !== routeFor(route)) p.set(route, p.width);
    };
    window.addEventListener("message", receive);
    return () => {
      observer.disconnect();
      window.removeEventListener("message", receive);
    };
  });
  return (
    <main class="screen-lab" aria-label="Telas completas" hidden={!p.active}>
      <div class="screen-bar">
        <nav class="screen-tabs" aria-label="Telas da WebUI">
          <For each={screens}>
            {(target) => (
              <button
                type="button"
                aria-current={p.route.screen === target ? "page" : undefined}
                aria-label={screenNames[target]}
                onClick={() => {
                  if (target !== p.route.screen)
                    p.set(
                      { ...p.route, screen: target, scenario: "default", session: "" },
                      p.width,
                    );
                }}
              >
                <Icon
                  name={
                    target === "sessions"
                      ? "sessions"
                      : target === "chat"
                        ? "messageSquare"
                        : "flaskConical"
                  }
                />
                {target === "labs" ? "Labs" : screenNames[target]}
              </button>
            )}
          </For>
        </nav>
        <div class="screen-lab-controls">
          <span class="screen-label" title="As alterações são temporárias e ficam nesta aba.">
            {temporary() ? "Sessão temporária" : "Dados simulados"}
          </span>
          <label class="screen-picker screen-cases">
            <select
              aria-label="Cenário da tela"
              value={p.route.scenario}
              onChange={(e) =>
                p.set({ ...p.route, session: "", scenario: e.currentTarget.value }, p.width, true)
              }
            >
              <For each={Object.entries(scenarios[p.route.screen])}>
                {(entry) => (
                  <option value={entry[0]} selected={entry[0] === p.route.scenario}>
                    {entry[1]}
                  </option>
                )}
              </For>
            </select>
            <Icon name="chevronDown" />
          </label>
          <button
            class="tool"
            type="button"
            aria-label="Reiniciar cenário"
            title="Reiniciar cenário"
            onClick={reset}
          >
            <Icon name="rotateCcw" />
          </button>
          <label class="screen-picker">
            <Icon name={p.width && p.width < 640 ? "smartphone" : "monitor"} />
            <select
              aria-label="Largura da tela"
              value={p.width}
              onChange={(e) => p.set(p.route, Number(e.currentTarget.value))}
            >
              <For each={[0, 320, 375, 390, 400, 430, 768, 820, 1280]}>
                {(w) => (
                  <option value={w} selected={w === p.width}>
                    {w ? w + " px" : "Ajustar"}
                  </option>
                )}
              </For>
            </select>
            <Icon name="chevronDown" />
          </label>
          <Show when={!temporary()}>
            <a
              class="tool"
              href={"./screens.html" + base()}
              target="_blank"
              rel="noreferrer"
              aria-label="Abrir tela em nova aba"
              title="Abrir cenário inicial em nova aba"
            >
              <Icon name="externalLink" />
            </a>
          </Show>
        </div>
      </div>
      <section
        class={["screen-stage", { "fixed-size": precise() }]}
        aria-label="Prévia navegável"
        ref={(node) => (stage = node)}
      >
        <div
          class="screen-display"
          style={
            precise()
              ? { width: p.width * fit() + "px", height: height() * fit() + "px" }
              : { width: "100%", height: "100%" }
          }
        >
          <iframe
            title={"OpenClaw · " + screenNames[p.route.screen]}
            ref={(node) => (frame = node)}
            src={src()}
            style={
              precise()
                ? {
                    width: p.width + "px",
                    height: height() + "px",
                    transform: "scale(" + fit() + ")",
                  }
                : { width: "100%", height: "100%", transform: "none" }
            }
          />
        </div>
      </section>
    </main>
  );
}
