import type { JSX } from "@solidjs/web";
import { createSignal, createMemo, For, Show } from "solid-js";
import { Icon, sessionIconMask } from "../components/solid/icon.tsx";
import { SettingsGroup, SettingsStatus } from "../components/solid/settings-ui.tsx";
import { Tabs } from "../components/solid/tabs.tsx";

type Artwork = {
  title: string;
  summary: string;
  image?: string;
  letters?: string;
  colors?: readonly [string, string];
};
function Tile(props: { item: Artwork; style: "plugins" | "channels" }) {
  const [broken, setBroken] = createSignal<string>();
  const image = () => (props.item.image !== broken() ? props.item.image : undefined);
  const tile = () => props.style + "-tile";
  const colors = () => props.item.colors;
  return (
    <span
      class={[tile(), !image() && tile() + "--fallback"]}
      aria-hidden="true"
      style={
        image() || !colors()
          ? undefined
          : props.style === "plugins"
            ? { background: `linear-gradient(135deg, ${colors()?.join(", ")})` }
            : { "--channels-art-a": colors()?.[0], "--channels-art-b": colors()?.[1] }
      }
    >
      <Show
        when={image()}
        keyed
        fallback={<span>{props.item.letters || props.item.title.slice(0, 2).toUpperCase()}</span>}
      >
        {(url) => <img src={url} alt="" decoding="async" onError={() => setBroken(url)} />}
      </Show>
    </span>
  );
}
export type CatalogItem = Artwork & { id: string; enabled: boolean; disabled?: boolean };
export function CatalogList(p: {
  items: readonly CatalogItem[];
  label: string;
  empty: JSX.Element;
  onOpen: (key: string) => void;
  advanced?: JSX.Element;
}) {
  const [q, setQ] = createSignal("");
  const [tab, setTab] = createSignal("installed");
  const rows = createMemo(() =>
    p.items
      .filter((x) =>
        (x.title + " " + x.summary)
          .toLowerCase()
          .normalize("NFC")
          .includes(q().trim().toLowerCase().normalize("NFC")),
      )
      .toSorted((a, b) => a.title.localeCompare(b.title)),
  );
  return (
    <div class="plugins-settings-content">
      <Show when={p.advanced !== undefined}>
        <Tabs
          class="hub-tabs hub-tabs--sub plugin-settings-hub-tabs oc-segmented plugins-settings-tabs"
          ariaLabel="Plugin settings sections"
          active={tab()}
          items={["Installed", "Advanced"].map((label) => ({
            label,
            value: label.toLowerCase(),
            className: "hub-tab oc-segmented-item",
            panelId: "plugin-settings",
            id: "tab-" + label.toLowerCase(),
          }))}
          onSelect={setTab}
        />
      </Show>
      <div
        role={p.advanced !== undefined ? "tabpanel" : undefined}
        id="plugin-settings"
        aria-labelledby={p.advanced !== undefined ? "tab-" + tab() : undefined}
      >
        <Show when={tab() === "installed"} fallback={p.advanced}>
          <label class="plugins-settings-search">
            <span class="settings-control__sr-label">{p.label}</span>
            <span aria-hidden="true">
              <Icon name="search" />
            </span>
            <input
              class="settings-input"
              type="search"
              value={q()}
              aria-label={p.label}
              placeholder={p.label}
              onInput={(e) => setQ(e.currentTarget.value)}
            />
          </label>
          <SettingsGroup carapace>
            <For each={rows()} keyed={(x) => x.id} fallback={p.empty}>
              {(row) => {
                const status = () => (row().enabled ? "Enabled" : "Disabled");
                return (
                  <article class="settings-row settings-row--nav plugins-settings-row oc-settings-row">
                    <Tile style="plugins" item={row()} />
                    <div class="settings-row__text oc-settings-row-content">
                      <a
                        aria-label={row().title}
                        href={"#plugin-" + encodeURIComponent(row().id)}
                        class="settings-row__text plugins-settings-row__link"
                        onClick={(e) => {
                          e.preventDefault();
                          p.onOpen(row().id);
                        }}
                      >
                        <span class="settings-row__title oc-settings-row-title">{row().title}</span>
                        <span class="settings-row__desc oc-settings-row-description">
                          {row().summary}
                        </span>
                      </a>
                    </div>
                    <div class="settings-row__control oc-settings-row-control">
                      <span
                        class="plugins-settings-row__status"
                        title={status()}
                        data-plugin-state={row().enabled ? "enabled" : "disabled"}
                      >
                        <SettingsStatus kind={row().enabled ? "ok" : "muted"} label={status()} />
                      </span>
                      <span class="settings-row__chevron" aria-hidden="true">
                        <i
                          class="session-css-icon"
                          style={{ "mask-image": sessionIconMask("chevronRight") }}
                        />
                      </span>
                    </div>
                  </article>
                );
              }}
            </For>
          </SettingsGroup>
        </Show>
      </div>
    </div>
  );
}

export type ChannelItem = Artwork & { state?: string; kind?: "ok" | "warn" | "danger" | "muted" };
export function ChannelAccount(p: {
  item: ChannelItem;
  onOpen: () => void;
  onSetup?: () => void;
  disabled?: boolean;
}) {
  const tile = () => <Tile item={p.item} style="channels" />;
  const copy = () => (
    <>
      <span class="settings-row__title">{p.item.title}</span>
      <Show when={p.item.summary}>
        <span class="settings-row__desc">{p.item.summary}</span>
      </Show>
    </>
  );
  return (
    <Show
      when={p.onSetup}
      fallback={
        <button
          type="button"
          class="settings-row settings-row--nav channels-item"
          onClick={() => p.onOpen()}
        >
          {tile()}
          <div class="settings-row__text">{copy()}</div>
          <div class="settings-row__control">
            <Show when={p.item.state}>
              {(state) => <SettingsStatus label={state()} kind={p.item.kind ?? "muted"} />}
            </Show>
            <span class="settings-row__chevron" aria-hidden="true">
              <Icon name="chevronRight" />
            </span>
          </div>
        </button>
      }
    >
      <div class="settings-row channels-item">
        <button
          type="button"
          class="channels-item__detail"
          title="Open details"
          onClick={() => p.onOpen()}
        >
          {tile()}
          <span class="settings-row__text">{copy()}</span>
        </button>
        <div class="settings-row__control">
          <button
            type="button"
            class="btn btn--sm"
            disabled={p.disabled}
            aria-label={"Set up " + p.item.title}
            onClick={() => p.onSetup?.()}
          >
            Set up
          </button>
        </div>
      </div>
    </Show>
  );
}
