import { createSignal, For } from "solid-js";
import { Icon } from "@openclaw/carapace";
import { examples, format, matching } from "./catalog.ts";
import { measurementCount, measuredScenarios, verifiedStates } from "./comparison.tsx";
import { origin } from "./source.ts";
import baseline from "./baseline.json";

export function Coverage(p: { select: (id: number) => void }) {
  const [term, setTerm] = createSignal("");
  const visible = () =>
    examples.filter((e) =>
      matching([e.key, e.label, e.api, e.name, e.category, origin(e)].join(" "), term()),
    );
  return (
    <div class="stage coverage">
      <div class="intro">
        <div class="crumb">
          Control UI · {baseline.inventory} · {baseline.inventorySha.slice(0, 12)}
        </div>
        <h1>Cobertura</h1>
        <p>
          45 famílias com uma parcela visual compartilhável e duas de responsabilidade do produto.
          Cada linha abre um exemplo. O inventário comparou {measuredScenarios} dos{" "}
          {examples.reduce((sum, e) => sum + e.states.length, 0)} cenários com a Control UI{" "}
          {baseline.inventoryVersion} em três larguras e dois modos de cor. As medições são dessa
          versão.
        </p>
      </div>
      <div class="count-strip">
        <For
          each={[
            ["Famílias", examples.length],
            ["Estados de exemplo", examples.reduce((n, e) => n + e.states.length, 0)],
            ["Entradas", examples.reduce((n, e) => n + e.total, 0)],
            ["Usos", examples.reduce((n, e) => n + e.uses, 0)],
          ]}
        >
          {([label, n]) => (
            <div>
              <small>{label}</small>
              <b>{format(Number(n))}</b>
            </div>
          )}
        </For>
      </div>
      <p class="coverage-hint">
        O inventário identificou {format(examples.reduce((n, e) => n + e.direct, 0))} usos pelo nome
        e arquivo de origem. Abra “Família no inventário” para ver os locais no código. Esses
        números medem a versão de referência e não indicam adoção do pacote.
      </p>
      <label class="find">
        <Icon name="search" />
        <input
          type="search"
          placeholder="Filtrar por família, origem ou API"
          aria-label="Filtrar cobertura"
          value={term()}
          onInput={(e) => setTerm(e.currentTarget.value)}
        />
      </label>
      <div class="coverage-list">
        <header>
          <span>Família</span>
          <span>Implementação</span>
          <span>Entradas</span>
          <span>Usos</span>
        </header>
        <For each={visible()} fallback={<p>Nenhuma família encontrada.</p>}>
          {(e) => (
            <button onClick={() => p.select(e.id)}>
              <span>
                <Icon name={e.icon} />
                {e.label}
              </span>
              <span>
                {origin(e)}
                <small class="coverage-proof">
                  {measurementCount(e.id)
                    ? verifiedStates(e.id) +
                      " de " +
                      e.states.length +
                      " cenários · " +
                      measurementCount(e.id) +
                      " pares"
                    : "Sem comparação direta"}
                </small>
              </span>
              <span>{format(e.total)}</span>
              <span>{format(e.uses)}</span>
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
