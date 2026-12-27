import { For, Show } from "solid-js";
import { palettes, type Palette } from "../foundations/themes.ts";
import { Icon } from "../components/solid/icon.tsx";

function ThemeCard(props: {
  id: Palette | "custom";
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  const importing = () => props.id === "custom" && !props.selected;
  return (
    <button
      class={[
        "settings-theme-card",
        "settings-theme-card--" + props.id,
        { "settings-theme-card--active": props.selected },
      ]}
      type="button"
      aria-pressed={importing() ? undefined : props.selected ? "true" : "false"}
      data-theme-id={props.id}
      onClick={() => props.onClick()}
    >
      <span class="settings-theme-card__swatch" aria-hidden="true">
        <Show
          when={!importing()}
          fallback={
            <span class="settings-theme-card__icon">
              <Icon name="download" />
            </span>
          }
        >
          <span class="settings-theme-card__palette">
            <span class="settings-theme-card__line" />
            <span class="settings-theme-card__line settings-theme-card__line--short" />
            <span class="settings-theme-card__chips">
              <span class="settings-theme-card__chip settings-theme-card__chip--accent" />
              <span class="settings-theme-card__chip settings-theme-card__chip--accent-2" />
            </span>
          </span>
        </Show>
        <Show when={props.selected}>
          <span class="settings-theme-card__check">
            <Icon name="check" />
          </span>
        </Show>
      </span>
      <span class="settings-theme-card__label">{props.label}</span>
    </button>
  );
}

export function ThemeGrid(props: {
  value: Palette;
  label: string;
  onSelect: (v: Palette) => void;
  custom?: { label: string; selected: boolean; onClick: () => void };
}) {
  const names = Object.keys(palettes).filter((s): s is Palette => Object.hasOwn(palettes, s));
  return (
    <div class="settings-row settings-row--stacked" role="group" aria-label={props.label}>
      <div class="settings-theme-grid">
        <For each={names}>
          {(theme) => (
            <ThemeCard
              id={theme}
              label={palettes[theme]}
              selected={!props.custom?.selected && props.value === theme}
              onClick={() => props.onSelect(theme)}
            />
          )}
        </For>
        <Show when={props.custom}>
          {(custom) => (
            <ThemeCard
              id="custom"
              label={custom().label}
              selected={custom().selected}
              onClick={() => custom().onClick()}
            />
          )}
        </Show>
      </div>
    </div>
  );
}
