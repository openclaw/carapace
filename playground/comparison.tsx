import baseline from "./baseline.json";
import { For, Show, createSignal, onCleanup } from "solid-js";
import { format, type Example } from "./catalog.ts";
import type { Scenario } from "./scenario.ts";
import records from "./fidelity.json";
import "./reference.css";

export type Pair = (typeof records)[number];
const byFamily = new Map<number, Pair[]>();
for (const record of records) {
  const group = byFamily.get(record.f) ?? [];
  group.push(record);
  byFamily.set(record.f, group);
}

export function comparison(s: Scenario, width: number) {
  const phone = (w: number) => w <= 640;
  const score = (r: Pair) =>
    (r.mode === s.mode ? 0 : 100_000) +
    (phone(width) === phone(r.w) ? 0 : 10_000) +
    Math.abs(r.w - width);
  return byFamily
    .get(s.id)
    ?.filter((r) => r.s === s.state)
    .reduce<Pair | undefined>((best, r) => (!best || score(r) < score(best) ? r : best), undefined);
}
export const verifiedStates = (id: number) => new Set(byFamily.get(id)?.map((r) => r.s)).size;
export const measuredScenarios = Array.from(byFamily.keys()).reduce(
  (n, id) => n + verifiedStates(id),
  0,
);
export function measurementCount(id: number) {
  return byFamily.get(id)?.length ?? 0;
}
function sourceName(pair: Pair) {
  switch (pair.kind) {
    case "tokens":
      return "WebUI · variáveis CSS";
    case "composition":
      return "WebUI · composição de teste";
    case "component":
      return "WebUI · componente isolado";
    default:
      return "WebUI · aplicação isolada";
  }
}

function Capture(p: { file: File; label: string; primary: boolean }) {
  const url = URL.createObjectURL(p.file);
  onCleanup(() => URL.revokeObjectURL(url));
  return (
    <figure>
      <figcaption>
        {p.label}
        <a href={url} target="_blank" rel="noreferrer">
          Ampliar ↗
        </a>
      </figcaption>
      <a
        class={p.primary ? "original" : "paired-local"}
        href={url}
        target="_blank"
        rel="noreferrer"
      >
        <img src={url} alt={p.label} />
      </a>
    </figure>
  );
}

export function Comparison(p: {
  example: Example;
  pair: Pair;
  scenario: Scenario;
  width: number;
  height: number;
  match: (target: Pair) => void;
}) {
  const [full, toggle] = createSignal(false);
  const [files, select] = createSignal(new Map<string, File>());
  const fullPage = () => p.pair.frames || full();
  const captures = () =>
    ["original", "local"].map((side) => {
      const { f, s, w, mode } = p.pair;
      const name = `F03-${f}-${s}-${w}-${mode}-${side}${fullPage() ? "-tela" : ""}.png`;
      return { name, file: files().get(name), primary: side === "original" };
    });
  const isExact = () =>
    p.scenario.state === p.pair.s &&
    p.scenario.mode === p.pair.mode &&
    p.scenario.palette === "claw" &&
    p.width === p.pair.w &&
    p.height === p.pair.h &&
    !p.scenario.long &&
    p.scenario.motion;
  return (
    <section class="paired" aria-label="Comparação com a WebUI">
      <header>
        <div>
          <h2>{p.pair.label}</h2>
          <span>
            {p.example.states[p.pair.s]} · Claw {p.pair.mode === "dark" ? "escuro" : "claro"} ·{" "}
            {p.pair.w} × {p.pair.h} px
          </span>
        </div>
        <Show when={files().size > 0 && !p.pair.frames}>
          <button class="soft" onClick={() => toggle((v) => !v)}>
            {full() ? "Ver recortes" : "Ver telas inteiras"}
          </button>
        </Show>
      </header>
      <Show when={!isExact()}>
        <div class="comparison-scope">
          <span>A medição mais próxima usa outra configuração.</span>
          <button onClick={() => p.match(p.pair)}>Usar essa configuração</button>
        </div>
      </Show>
      <div class="reference-samples">
        <For each={byFamily.get(p.pair.f)?.filter((row) => row.s === p.pair.s)}>
          {(row) => (
            <button
              class="soft"
              type="button"
              aria-pressed={row === p.pair ? "true" : "false"}
              onClick={() => p.match(row)}
            >
              {row.w} px · {row.mode === "dark" ? "Escuro" : "Claro"}
              <span>
                {format(row.values - row.diff)} de {format(row.values)} medidas
              </span>
            </button>
          )}
        </For>
      </div>
      <div class="comparison-scope">
        <span>
          {sourceName(p.pair)} · {baseline.inventoryVersion} · {p.pair.route}
        </span>
        <a
          href={`https://github.com/openclaw/openclaw/tree/${baseline.inventorySha}/ui/src`}
          target="_blank"
          rel="noreferrer"
        >
          Ver versão medida ↗
        </a>
      </div>
      <details class="reference-files">
        <summary>Comparar capturas locais do inventário</summary>
        <p>Selecione os arquivos PNG do mesmo ensaio. As imagens ficam neste navegador.</p>
        <input
          type="file"
          accept="image/png"
          multiple
          aria-label="Capturas locais"
          onChange={(e) => {
            const pngs = Array.from(e.currentTarget.files ?? []).filter(
              (f) => f.type === "image/png",
            );
            select(new Map(pngs.map((file) => [file.name, file])));
          }}
        />
        <div class="paired-images">
          <For each={captures()}>
            {(item) => (
              <Show when={item.file} fallback={<code>{item.name}</code>}>
                {(file) => (
                  <Capture
                    file={file()}
                    label={item.primary ? sourceName(p.pair) : "Carapace · inventário"}
                    primary={item.primary}
                  />
                )}
              </Show>
            )}
          </For>
        </div>
      </details>
      <footer>
        <span>
          {format(p.pair.values - p.pair.diff)} de {format(p.pair.values)} medidas coincidiram na
          medição histórica. A tolerância para largura e altura é de 0,5 px.
        </span>
        <Show when={p.pair.kind === "component"}>
          <span>A referência usa o componente original com dados de teste.</span>
        </Show>
        <Show when={p.pair.kind === "tokens"}>
          <span>
            As amostras usam as variáveis CSS da WebUI para medir a escala ou a duração das
            transições.
          </span>
        </Show>
        <Show when={p.pair.kind === "composition"}>
          <span>Composição montada para o teste com estilos e controles originais da WebUI.</span>
        </Show>
        <Show when={p.pair.f === 41 && p.pair.s === 0}>
          <span>
            O teste mede a moldura e os elementos do Workboard incorporado. Os dois quadros usam as
            mesmas 17 tarefas fictícias.
          </span>
        </Show>
        <Show when={p.pair.f === 34 && p.pair.s === 1}>
          <span>
            O exemplo mostra o pedido vencido nas notificações. As três decisões ficam
            desabilitadas.
          </span>
        </Show>
        <Show when={p.pair.f === 25 && p.pair.frames}>
          <span>
            O detalhe da sessão ultrapassa a altura da janela. As telas mostram o início do painel.
          </span>
        </Show>
        <Show when={p.pair.f === 19 && p.pair.frames}>
          <span>Na WebUI o menu ultrapassa a janela. A prévia mantém a margem direita.</span>
        </Show>
        <Show when={p.pair.f === 29 && p.pair.s === 0}>
          <span>As duas capturas usam a busca por “mini”.</span>
        </Show>
        <Show when={p.pair.f === 28 && p.pair.s === 0 && p.pair.w === 400}>
          <span>
            No celular, o agente é escolhido nos filtros. A medição cobre o campo e o rótulo.
          </span>
        </Show>
      </footer>
    </section>
  );
}
