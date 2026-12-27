import { InventoryDetails } from "./inventory-details.tsx";
import { Comparison, comparison } from "./comparison.tsx";
import { Coverage } from "./coverage.tsx";
import { info, origin } from "./source.ts";
import { render } from "@solidjs/web";
import { For, Show, createSignal, createMemo, createEffect, onSettled } from "solid-js";
import { examples, sections, matching } from "./catalog.ts";
import { readScenario, writeScenario, themeNames, type Scenario } from "./scenario.ts";
import { Icon, palettes, type IconName } from "@openclaw/carapace";
import baseline from "./baseline.json";
import "./shell.css";
import { ScreenLab, describeScreen, screenURL } from "./screen-lab.tsx";
import { screenNames, readRoute, type LocationState } from "./screens/routes.ts";
const mark = "./webui/favicon.svg";

type View = "preview" | "reference" | "source";
type Note = { id: number; label: string; state: string; scenario: string; value: string };
const notesKey = "carapace.local.rev001.notes";
const safeNotes = (): Record<string, Note> => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(notesKey) || "{}");
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return {};
    const valid = Object.entries(stored).filter((entry): entry is [string, Note] => {
      const [key, note] = entry;
      return (
        note?.scenario === key &&
        Number.isInteger(note.id) &&
        typeof note.label === "string" &&
        typeof note.state === "string" &&
        typeof note.value === "string"
      );
    });
    return Object.fromEntries(valid);
  } catch {
    return {};
  }
};
const readView = (): View => {
  const x = new URLSearchParams(location.hash.slice(1)).get("view");
  return x === "source" || x === "reference" ? x : "preview";
};
const urlFor = (s: Scenario, v: View = "preview") =>
  "#" + writeScenario(s) + (v !== "preview" ? "&view=" + v : "");
const views: [View, string, IconName][] = [
  ["preview", "Prévia", "layoutGrid"],
  ["reference", "Referência", "image"],
  ["source", "Código", "codeXml"],
];
function Action(p: {
  icon: IconName;
  label: string;
  act: () => void;
  on?: boolean;
  text?: string;
  cl?: string;
}) {
  return (
    <button
      class={["tool", p.cl]}
      aria-label={p.label}
      title={p.label}
      aria-pressed={p.on === undefined ? undefined : p.on ? "true" : "false"}
      onClick={() => p.act()}
    >
      <Icon name={p.icon} />
      <Show when={p.text}>
        <span>{p.text}</span>
      </Show>
    </button>
  );
}
function WidthControl(p: { s: Scenario; change: (n: number) => void }) {
  return (
    <div class="dimensions">
      <Icon
        name={
          p.s.width === 0 || p.s.width > 820
            ? "monitor"
            : p.s.width <= 430
              ? "smartphone"
              : "monitorSmartphone"
        }
      />
      <select
        aria-label="Largura da prévia"
        value={p.s.width}
        onChange={(e) => p.change(Number(e.currentTarget.value))}
      >
        <For each={[0, 320, 375, 390, 400, 430, 768, 820, 1280]}>
          {(n) => (
            <option value={n} selected={p.s.width === n}>
              {n ? n + " px" : "Ajustar"}
            </option>
          )}
        </For>
      </select>
      <Icon name="chevronDown" />
    </div>
  );
}

function App() {
  const [sc, change] = createSignal(readScenario(location.hash));
  const screenFromURL = () => new URLSearchParams(location.hash.slice(1)).has("screen");
  const [showScreens, displayScreens] = createSignal(screenFromURL());
  const [visitedScreens, visited] = createSignal(showScreens());
  const [route, chooseScreen] = createSignal(readRoute(location.hash));
  const [screenWidth, setScreenWidth] = createSignal(
    screenFromURL() ? readScenario(location.hash).width : 0,
  );
  const [run, restart] = createSignal(0);
  const [view, setView] = createSignal<View>(readView());
  const [search, filter] = createSignal("");
  const [coverage, setCoverage] = createSignal(false);
  const [night, dim] = createSignal(false);
  const [drawer, toggleDrawer] = createSignal(false);
  const [wide, expand] = createSignal(false);
  const [toast, ping] = createSignal("");
  const [notes, setNotes] = createSignal(safeNotes());
  const [renderId, remount] = createSignal(0);
  const [width, resize] = createSignal(0);
  const [collapsed, fold] = createSignal<string[]>([]);
  const [comment, showNote] = createSignal(false);
  let notice: number,
    searchBox!: HTMLInputElement,
    sheet!: HTMLDialogElement,
    container!: HTMLDivElement;
  const example = () => {
    const current = examples[sc().id - 1];
    if (!current) throw new Error("Unknown example");
    return current;
  };
  const pair = createMemo(() => comparison(sc(), sc().width || width() || 1280));
  const state = () => example().states[sc().state] ?? example().label;
  const noteKey = () =>
    showScreens() ? screenURL(route(), screenWidth()).slice(1) : writeScenario(sc());
  const reviewTitle = () => (showScreens() ? screenNames[route().screen] : example().label);
  const reviewState = () =>
    showScreens()
      ? describeScreen(route()) +
        " · " +
        (route().mode === "dark" ? "Escuro" : "Claro") +
        (screenWidth() ? " · " + screenWidth() + " px" : "")
      : state();
  function moveToScreen(next: LocationState, w: number, reset = false) {
    const hash = screenURL(next, w);
    const navigate =
      !showScreens() || route().screen !== next.screen || route().session !== next.session;
    if (location.hash !== hash) {
      if (navigate) history.pushState(null, "", hash);
      else history.replaceState(null, "", hash);
    }
    toggleDrawer(false);
    setCoverage(false);
    visited(true);
    displayScreens(true);
    chooseScreen(next);
    setScreenWidth(w);
    if (reset) restart((id) => id + 1);
  }
  function library(withCoverage = false) {
    if (showScreens()) history.pushState(null, "", urlFor(sc(), view()));
    displayScreens(false);
    setCoverage(withCoverage);
    toggleDrawer(false);
  }
  const currentNote = () => notes()[noteKey()]?.value ?? "";
  const noteList = () => Object.values(notes());
  function flash(s: string) {
    clearTimeout(notice);
    ping(s);
    notice = window.setTimeout(() => ping(""), 2400);
  }
  function sync() {
    const s = readScenario(location.hash);
    displayScreens(screenFromURL());
    if (screenFromURL()) {
      visited(true);
      const next = readRoute(location.hash);
      if (next.scenario !== route().scenario) restart((id) => id + 1);
      chooseScreen(next);
      setScreenWidth(s.width);
      setCoverage(false);
      toggleDrawer(false);
      return;
    }
    change(s);
    setView(readView());
    toggleDrawer(false);
    setCoverage(false);
  }
  function set(partial: Partial<Scenario>, nextView: View = view()) {
    const next = { ...sc(), ...partial };
    change(next);
    setView(nextView);
    const href = urlFor(next, nextView);
    if (location.hash !== href) history.replaceState(null, "", href);
  }
  function choose(id: number) {
    displayScreens(false);
    const next = { ...sc(), id, state: 0, long: false };
    const href = urlFor(next);
    if (location.hash !== href) history.pushState(null, "", href);
    change(next);
    setView("preview");
    setCoverage(false);
    toggleDrawer(false);
    document.querySelector(".workspace")?.scrollTo({ top: 0 });
  }
  async function copy(value: string, msg: string) {
    try {
      await navigator.clipboard.writeText(value);
      flash(msg);
    } catch {
      const t = document.createElement("textarea");
      t.style.position = "fixed";
      t.style.opacity = "0";
      t.value = value;
      (sheet.open ? sheet : document.body).append(t);
      t.select();
      const ok = document.execCommand("copy");
      t.remove();
      flash(ok ? msg : "Seu navegador não permitiu copiar.");
    }
  }
  function saveNote(value: string) {
    const n = { ...notes() };
    if (value.trim())
      n[noteKey()] = {
        id: showScreens() ? 0 : sc().id,
        label: reviewTitle(),
        state: reviewState(),
        scenario: noteKey(),
        value,
      };
    else delete n[noteKey()];
    setNotes(n);
    try {
      localStorage.setItem(notesKey, JSON.stringify(n));
    } catch {
      flash("Nota disponível somente nesta janela.");
    }
  }
  function copyAll() {
    const output = noteList().map(
      (n) =>
        `## ${n.id === 0 ? "Tela" : (examples[n.id - 1]?.key ?? n.id)} · ${n.label} · ${n.state}\n${n.value.trim()}\n\n#${n.scenario}`,
    );
    if (output.length) void copy(output.join("\n\n"), "Notas copiadas");
  }
  const groups = createMemo(() =>
    sections
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (m) =>
            !search() ||
            matching([m.name, m.label, m.key, m.api, m.category].join(" "), search()) ||
            m.related.some((r) => matching(r.id + " " + r.name, search())),
        ),
      }))
      .filter((g) => g.items.length),
  );
  const canvasSrc = createMemo(() => `./canvas.html?${writeScenario(sc())}&run=${renderId()}`);
  const frameWidth = () => sc().width || width();
  const scale = () => (width() && frameWidth() ? Math.min(1, width() / frameWidth()) : 1);
  const frameH = () =>
    sc().width > 820
      ? 900
      : sc().width && sc().width <= 430
        ? 844
        : sc().width
          ? 1024
          : Math.max(width() > 640 ? 528 : 432, Math.min(710, Math.round(width() * 0.56)));
  const source = () => info(example());
  let pendingSize = 0;
  const sizeListener = new ResizeObserver(([entry]) => {
    if (!entry) return;
    const next = Math.floor(entry.contentRect.width);
    cancelAnimationFrame(pendingSize);
    if (!next || next === width()) return;
    pendingSize = requestAnimationFrame(() => {
      if (entry.target.isConnected) resize(next);
    });
  });
  onSettled(() => {
    const pop = () => sync();
    const dismiss = (e: MessageEvent) => {
      if (
        e.data?.kind === "cp-escape" &&
        e.source === container?.querySelector("iframe")?.contentWindow
      )
        expand(false);
    };
    const key = (e: KeyboardEvent) => {
      if (showScreens()) return;
      if (e.key === "Escape") {
        if (sheet.open) return;
        toggleDrawer(false);
        expand(false);
        if (document.activeElement === searchBox) {
          filter("");
          searchBox.blur();
        }
      } else if (
        (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) &&
        !sheet.open &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          e.target instanceof HTMLSelectElement
        )
      ) {
        e.preventDefault();
        if (innerWidth <= 850) toggleDrawer(true);
        requestAnimationFrame(() => searchBox.focus());
      }
    };
    window.addEventListener("popstate", pop);
    window.addEventListener("hashchange", pop);
    window.addEventListener("keydown", key);
    window.addEventListener("message", dismiss);
    return () => {
      sizeListener.disconnect();
      cancelAnimationFrame(pendingSize);
      window.removeEventListener("hashchange", pop);
      window.removeEventListener("popstate", pop);
      window.removeEventListener("keydown", key);
      window.removeEventListener("message", dismiss);
    };
  });
  createEffect(reviewTitle, (title) => {
    document.title = title + " · Carapace";
    requestAnimationFrame(() =>
      document.querySelector(".catalog [aria-current=page]")?.scrollIntoView({ block: "nearest" }),
    );
  });
  createEffect(
    () => comment(),
    (v) => {
      if (v && !sheet.open) sheet.showModal();
      if (!v && sheet.open) sheet.close();
    },
  );
  return (
    <div
      class={[
        "app-shell",
        {
          night: showScreens() ? route().mode === "dark" : night(),
          expanded: wide(),
          navigating: drawer(),
        },
      ]}
    >
      <header class="mast">
        <div class="mast-brand">
          <Show when={!showScreens()}>
            <Action
              cl="menu-button"
              icon="menu"
              label="Abrir navegação"
              act={() => toggleDrawer(!drawer())}
            />
          </Show>
          <button
            class="brand"
            onClick={() => {
              filter("");
              choose(9);
            }}
          >
            <img src={mark} alt="" />
            Carapace
          </button>
        </div>
        <nav class="mast-nav" aria-label="Áreas">
          <button
            aria-current={!showScreens() && !coverage() ? "page" : undefined}
            onClick={() => library()}
          >
            Playground
          </button>
          <button
            aria-current={showScreens() ? "page" : undefined}
            onClick={() => moveToScreen(route(), screenWidth())}
          >
            Telas
          </button>
          <button aria-current={coverage() ? "page" : undefined} onClick={() => library(true)}>
            Cobertura
          </button>
        </nav>
        <div class="top-actions">
          <Show
            when={showScreens()}
            fallback={
              <Action
                icon={night() ? "sun" : "moon"}
                label={night() ? "Interface clara" : "Interface escura"}
                act={() => dim(!night())}
              />
            }
          >
            <Action
              icon={route().mode === "dark" ? "sun" : "moon"}
              label={route().mode === "light" ? "Tela escura" : "Tela clara"}
              act={() =>
                moveToScreen(
                  { ...route(), mode: route().mode === "dark" ? "light" : "dark" },
                  screenWidth(),
                )
              }
            />
          </Show>
          <Action
            cl="notes-btn"
            label="Notas do cenário"
            text={noteList().length ? "Notas (" + noteList().length + ")" : "Notas"}
            icon="messageSquare"
            act={() => showNote(true)}
          />
          <Show when={!showScreens() || !route().session.startsWith("local-")}>
            <Action
              cl="share"
              label="Copiar link do cenário"
              icon="link"
              text="Copiar link"
              act={() =>
                void copy(
                  location.href.split("#")[0] +
                    (showScreens() ? screenURL(route(), screenWidth()) : urlFor(sc(), view())),
                  "Link local copiado",
                )
              }
            />
          </Show>
        </div>
      </header>
      <Show when={visitedScreens()}>
        <ScreenLab
          active={showScreens()}
          route={route()}
          width={screenWidth()}
          run={run()}
          set={moveToScreen}
        />
      </Show>
      <Show when={!showScreens()}>
        <Show when={drawer()}>
          <button aria-label="Fechar navegação" class="scrim" onClick={() => toggleDrawer(false)} />
        </Show>
        <aside class="rail" aria-label="Catálogo">
          <div class="rail-top">
            <label class="find">
              <Icon name="search" />
              <input
                ref={(e) => (searchBox = e)}
                type="search"
                aria-label="Buscar na biblioteca"
                placeholder="Buscar na biblioteca"
                value={search()}
                onInput={(e) => filter(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const first = groups()[0]?.items[0];
                    if (first) choose(first.id);
                  }
                }}
              />
              <Show when={!search()}>
                <kbd>/</kbd>
              </Show>
            </label>
          </div>
          <nav class="catalog" aria-label="Famílias">
            <For
              each={groups()}
              fallback={
                <div class="not-found">
                  Nenhum resultado.<button onClick={() => filter("")}>Limpar busca</button>
                </div>
              }
            >
              {(section) => {
                const hidden = () => !search() && collapsed().includes(section.name);
                return (
                  <section>
                    <button
                      class="category"
                      aria-expanded={!hidden() ? "true" : "false"}
                      onClick={() =>
                        fold((prev) =>
                          hidden()
                            ? prev.filter((x) => x !== section.name)
                            : [...prev, section.name],
                        )
                      }
                    >
                      {section.name}
                      <Icon name={hidden() ? "chevronRight" : "chevronDown"} />
                    </button>
                    <Show when={!hidden()}>
                      <For each={section.items}>
                        {(item) => (
                          <a
                            href={urlFor({ ...sc(), id: item.id, state: 0, long: false })}
                            aria-current={!coverage() && item.id === sc().id ? "page" : undefined}
                            onClick={(e) => {
                              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                                e.preventDefault();
                                choose(item.id);
                              }
                            }}
                          >
                            <Icon name={item.icon} />
                            <span>{item.label}</span>
                          </a>
                        )}
                      </For>
                    </Show>
                  </section>
                );
              }}
            </For>
          </nav>
          <footer>
            <span>
              <i />
              Local
            </span>
            <span>Control UI {baseline.version}</span>
          </footer>
        </aside>
        <main class="workspace">
          <Show when={!coverage()} fallback={<Coverage select={choose} />}>
            <div class="stage">
              <div class="intro">
                <div class="crumb">
                  <span>Biblioteca</span>
                  <Icon name="chevronRight" />
                  {example().category}
                </div>
                <div class="heading">
                  <h1>{example().label}</h1>
                  <Show when={!example().host}>
                    <code>{example().api}</code>
                  </Show>
                </div>
                <p>{example().subtitle}</p>
              </div>
              <div class="stage-grid">
                <section class="preview-area" aria-label="Área de demonstração">
                  <header class="preview-toolbar">
                    <div class="panel-links">
                      <For each={views}>
                        {([k, label, icon]) => (
                          <button
                            title={label}
                            aria-label={label}
                            aria-pressed={view() === k ? "true" : "false"}
                            onClick={() => set({}, k)}
                          >
                            <Icon name={icon} />
                            <span>{label}</span>
                          </button>
                        )}
                      </For>
                    </div>
                    <div class="tools">
                      <Show when={view() !== "source"}>
                        <WidthControl s={sc()} change={(w) => set({ width: w })} />
                      </Show>
                      <Show when={view() === "preview"}>
                        <Action
                          icon="rotateCcw"
                          label="Reiniciar exemplo"
                          act={() => remount((n) => n + 1)}
                        />
                      </Show>
                      <Action
                        icon={wide() ? "minimize" : "maximize"}
                        label={wide() ? "Sair da tela cheia" : "Tela cheia"}
                        act={() => expand(!wide())}
                      />
                    </div>
                  </header>
                  <div
                    class="play"
                    ref={(e) => {
                      container = e;
                      sizeListener.disconnect();
                      sizeListener.observe(e);
                    }}
                  >
                    <Show when={view() === "preview"}>
                      <div
                        class="viewport"
                        style={{
                          height: Math.round(frameH() * scale()) + "px",
                          width: Math.round(frameWidth() * scale()) + "px",
                        }}
                      >
                        <iframe
                          title={example().label + " · " + state()}
                          width={frameWidth()}
                          height={frameH()}
                          src={canvasSrc()}
                          style={{ transform: "scale(" + scale() + ")" }}
                        />
                      </div>
                    </Show>
                    <Show when={view() === "reference"}>
                      <Show
                        when={pair()}
                        fallback={<p role="status">Sem comparação registrada para este cenário.</p>}
                      >
                        {(row) => (
                          <Comparison
                            example={example()}
                            pair={row()}
                            scenario={sc()}
                            width={frameWidth()}
                            height={frameH()}
                            match={(target) =>
                              set({
                                state: target.s,
                                palette: "claw",
                                mode: target.mode === "dark" ? "dark" : "light",
                                width: target.w,
                                motion: true,
                                long: false,
                              })
                            }
                          />
                        )}
                      </Show>
                    </Show>
                    <Show when={view() === "source"}>
                      <div class="implementation">
                        <Show
                          when={source()}
                          fallback={
                            <p>
                              O cenário ilustra uma composição do produto. Nenhuma API dedicada foi
                              criada na biblioteca.
                            </p>
                          }
                        >
                          {(s) => (
                            <>
                              <div class="file-title">
                                <code>
                                  {s().file} · {s().line}
                                </code>
                                <Action
                                  icon="copy"
                                  label="Copiar implementação"
                                  act={() => void copy(s().body, "Código copiado")}
                                />
                              </div>
                              <Show when={s().declaration}>
                                <h3>Parâmetros</h3>
                                <pre>{s().declaration}</pre>
                              </Show>
                              <h3>Implementação</h3>
                              <pre>{s().body}</pre>
                            </>
                          )}
                        </Show>
                      </div>
                    </Show>
                  </div>
                  <footer class="preview-status">
                    <Show when={view() === "preview"}>
                      <span>
                        <i />
                        Dados simulados
                      </span>
                      <span>
                        {frameWidth()} × {frameH()} px
                        {scale() < 1 ? " · " + Math.round(scale() * 100) + "%" : ""}
                      </span>
                    </Show>
                    <Show when={view() === "reference"}>
                      <Show when={pair()}>
                        {(row) => (
                          <>
                            <span>
                              Control UI {baseline.inventoryVersion} · {row().route}
                            </span>
                            <span>
                              {row().w} × {row().h}
                            </span>
                          </>
                        )}
                      </Show>
                    </Show>
                    <Show when={view() === "source"}>
                      <span>{origin(example())}</span>
                      <span>{example().key}</span>
                    </Show>
                  </footer>
                </section>
                <aside class="inspector">
                  <div class="tools-title">
                    <h2>Ajustes</h2>
                    <button
                      onClick={() => {
                        set(
                          {
                            state: 0,
                            mode: "light",
                            palette: "claw",
                            long: false,
                            width: 0,
                            motion: true,
                          },
                          "preview",
                        );
                        remount((n) => n + 1);
                      }}
                    >
                      Redefinir
                    </button>
                  </div>
                  <div class="setting">
                    <h3>Estado</h3>
                    <div class="choices">
                      <For each={example().states}>
                        {(label, i) => (
                          <button
                            aria-pressed={sc().state === i() ? "true" : "false"}
                            onClick={() => set({ state: i() }, "preview")}
                          >
                            <i />
                            {label}
                          </button>
                        )}
                      </For>
                    </div>
                  </div>
                  <div class="setting">
                    <h3>Aparência</h3>
                    <div class="modes">
                      <button
                        aria-pressed={sc().mode === "light" ? "true" : "false"}
                        onClick={() => set({ mode: "light" })}
                      >
                        <Icon name="sun" />
                        Claro
                      </button>
                      <button
                        aria-pressed={sc().mode === "dark" ? "true" : "false"}
                        onClick={() => set({ mode: "dark" })}
                      >
                        <Icon name="moon" />
                        Escuro
                      </button>
                    </div>
                    <label class="select-box">
                      <Icon name="palette" />
                      <select
                        aria-label="Tema da prévia"
                        value={sc().palette}
                        onChange={(e) => {
                          const p = themeNames.find((n) => n === e.currentTarget.value);
                          if (p) set({ palette: p }, "preview");
                        }}
                      >
                        <For each={themeNames}>
                          {(theme) => (
                            <option value={theme} selected={theme === sc().palette}>
                              {palettes[theme]}
                            </option>
                          )}
                        </For>
                      </select>
                      <Icon name="chevronDown" />
                    </label>
                  </div>
                  <div class="setting options">
                    <Show
                      when={[
                        7, 8, 9, 10, 11, 18, 24, 25, 28, 29, 30, 31, 32, 34, 37, 38, 39, 43,
                      ].includes(sc().id)}
                    >
                      <label>
                        Texto longo
                        <input
                          type="checkbox"
                          role="switch"
                          checked={sc().long}
                          onChange={(e) => set({ long: e.currentTarget.checked }, "preview")}
                        />
                      </label>
                    </Show>
                    <label>
                      Reduzir movimento
                      <input
                        type="checkbox"
                        role="switch"
                        checked={!sc().motion}
                        onChange={(e) => set({ motion: !e.currentTarget.checked }, "preview")}
                      />
                    </label>
                  </div>
                  <Show when={view() === "reference"}>
                    <p class="inspector-note">
                      <Show when={pair()}>
                        As medições da Control UI {baseline.inventoryVersion} usam dados simulados.
                        A comparação cobre os estilos CSS e as dimensões dos elementos medidos. A
                        tolerância para a largura e a altura é de 0,5 px.
                      </Show>
                    </p>
                  </Show>
                  <Show when={currentNote()}>
                    <button class="note-hint" onClick={() => showNote(true)}>
                      <Icon name="messageSquare" />
                      Ver nota deste estado
                    </button>
                  </Show>
                </aside>
              </div>
              <div class="context">
                <div>
                  <h2>Responsabilidades</h2>
                  <div class="scope-row">
                    <span>Carapace</span>
                    <p>{example().scope}</p>
                  </div>
                  <div class="scope-row">
                    <span>WebUI</span>
                    <p>{example().application}</p>
                  </div>
                </div>
                <div>
                  <h2>Origem</h2>
                  <p>{origin(example())}</p>
                  <Show when={source()?.origin} fallback={<code>{source()?.file}</code>}>
                    {(file) => (
                      <a
                        href={
                          "https://github.com/openclaw/openclaw/blob/" + baseline.sha + "/" + file()
                        }
                        target="_blank"
                        rel="noreferrer"
                      >
                        <code>{file()}</code>
                      </a>
                    )}
                  </Show>
                </div>
              </div>
              <For each={[example()]}>{(current) => <InventoryDetails item={current} />}</For>
            </div>
          </Show>
        </main>
      </Show>
      <dialog
        class="notes"
        ref={(el) => (sheet = el)}
        onClose={() => showNote(false)}
        aria-label="Notas do cenário"
      >
        <header>
          <h2>Notas</h2>
          <Action icon="x" label="Fechar" act={() => showNote(false)} />
        </header>
        <label>
          {reviewTitle()} · {reviewState()}
          <textarea
            value={currentNote()}
            onInput={(e) => saveNote(e.currentTarget.value)}
            placeholder="O que vale manter ou rever?"
            rows={6}
          />
        </label>
        <small>As notas ficam neste navegador, associadas a cada cenário.</small>
        <footer>
          <button onClick={copyAll} disabled={!noteList().length}>
            Copiar todas ({noteList().length})
          </button>
          <button class="share" onClick={() => showNote(false)}>
            Concluir
          </button>
        </footer>
        <Show when={toast()}>
          <span class="notice" role="status">
            {toast()}
          </span>
        </Show>
      </dialog>
      <Show when={toast() && !comment()}>
        <span role="status" class="notice">
          {toast()}
        </span>
      </Show>
    </div>
  );
}
render(() => <App />, document.getElementById("root")!);
