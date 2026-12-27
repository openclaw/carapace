import { createSignal, createMemo, For, Show } from "solid-js";
import baseline from "./baseline.json";
import { Icon } from "@openclaw/carapace";
import { format, matching, type Example } from "./catalog.ts";
export function InventoryDetails(p: { item: Example }) {
  const [term, filter] = createSignal("");
  const [direct, limit] = createSignal(false);
  const [page, next] = createSignal(1);
  const shown = createMemo(() =>
    p.item.related.filter(
      (row) =>
        (!direct() || row.extracted) &&
        matching(row.id + " " + row.name + " " + row.source, term()),
    ),
  );
  return (
    <details class="related">
      <summary>
        Família no inventário{" "}
        <span>
          {format(p.item.total)} entradas · {format(p.item.uses)} usos
        </span>
      </summary>
      <p>
        Control UI {baseline.inventoryVersion}. Das {format(p.item.uses)} ocorrências,{" "}
        {format(p.item.direct)} apontam para símbolos encontrados pelo nome e pelo arquivo de origem
        na extração. O vínculo é de código e ainda precisa ser testado no produto.
      </p>
      <div class="trace-tools">
        <label class="find">
          <Icon name="search" />
          <input
            aria-label="Filtrar entradas"
            type="search"
            placeholder="Nome, arquivo ou ID"
            value={term()}
            onInput={(e) => {
              filter(e.currentTarget.value);
              next(1);
            }}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={direct()}
            onChange={(e) => {
              limit(e.currentTarget.checked);
              next(1);
            }}
          />{" "}
          Com vínculo direto
        </label>
      </div>
      <div class="trace-row trace-title">
        <span>Entrada</span>
        <span>Origem na Control UI</span>
        <span>Usos</span>
      </div>
      <For each={shown().slice(0, 12 * page())} fallback={<p>Nenhuma entrada encontrada.</p>}>
        {(r) => (
          <div class="trace-row">
            <div>
              <strong>{r.name}</strong>
              <small>
                {r.id}
                {r.extracted ? " · vínculo direto" : ""}
              </small>
            </div>
            <code>
              <a
                href={`https://github.com/openclaw/openclaw/blob/${baseline.inventorySha}/${r.source.replace(":", "#L")}`}
                target="_blank"
                rel="noreferrer"
              >
                {r.source}
              </a>
            </code>
            <span>{format(r.calls)}</span>
          </div>
        )}
      </For>
      <Show when={shown().length > 12 * page()}>
        <button class="show-more" onClick={() => next((n) => n + 1)}>
          Mostrar mais · {shown().length - 12 * page()} restantes
        </button>
      </Show>
    </details>
  );
}
