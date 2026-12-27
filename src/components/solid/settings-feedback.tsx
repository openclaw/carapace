import { type JSX } from "@solidjs/web";
import { For, Show } from "solid-js";

type SettingsStatusKind = "ok" | "warn" | "danger" | "accent" | "running" | "muted";
const CARAPACE_STATUS_CLASS: Record<SettingsStatusKind, string> = {
  accent: "oc-status-info",
  running: "oc-status-info",
  danger: "oc-status-error",
  muted: "",
  ok: "oc-status-success",
  warn: "oc-status-warning",
};

export function RetryAction(props: {
  onRetry: () => void;
  label?: string;
  class?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}) {
  return (
    <button
      class={props.class ?? "btn btn--sm"}
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={() => props.onRetry()}
    >
      {props.label ?? "Retry"}
    </button>
  );
}

export function SettingsStatus(props: {
  kind: SettingsStatusKind;
  label: JSX.Element;
  dot?: boolean;
  carapace?: boolean;
}) {
  return (
    <span
      class={[
        "settings-status",
        props.kind === "muted" ? undefined : `settings-status--${props.kind}`,
        props.carapace ? `oc-status ${CARAPACE_STATUS_CLASS[props.kind]}` : undefined,
      ]}
    >
      <Show when={props.dot !== false}>
        <span class={["settings-status__dot", { "oc-status-indicator": props.carapace }]} />
      </Show>
      <span class={{ "oc-status-label": props.carapace }}>{props.label}</span>
    </span>
  );
}

export function SettingsValue(props: { value: JSX.Element; mono?: boolean }) {
  return (
    <span class={["settings-row__value", { "settings-row__value--mono": props.mono }]}>
      {props.value}
    </span>
  );
}

export function SettingsEmpty(props: { message: JSX.Element; carapace?: boolean }) {
  return (
    <Show when={props.carapace} fallback={<div class="settings-empty">{props.message}</div>}>
      <div class="settings-empty oc-empty">
        <div class="oc-empty-content">
          <p class="oc-empty-description">{props.message}</p>
        </div>
      </div>
    </Show>
  );
}

export function SettingsUnavailable(props: { message: JSX.Element }) {
  return <SettingsEmpty message={<span role="status">{props.message}</span>} />;
}

export function SettingsLoadingSkeleton(props: {
  label?: string;
  rows?: number;
  carapace?: boolean;
}) {
  return (
    <div
      class="settings-loading-skeleton"
      role="status"
      aria-busy="true"
      aria-label={props.label ?? "Loading"}
    >
      <div class="settings-loading-skeleton__rows" aria-hidden="true">
        <For each={Array.from({ length: Math.max(1, props.rows ?? 3) }, (_, index) => index)}>
          {(index) => (
            <div
              class={[
                "settings-row settings-loading-skeleton__row",
                { "oc-settings-row": props.carapace },
              ]}
            >
              <div class={["settings-row__text", { "oc-settings-row-content": props.carapace }]}>
                <span
                  class={[
                    "skeleton settings-loading-skeleton__title",
                    { "oc-skeleton-line oc-skeleton-line-short": props.carapace },
                  ]}
                />
                <span
                  class={[
                    "skeleton settings-loading-skeleton__description",
                    { "oc-skeleton-line": props.carapace },
                  ]}
                />
              </div>
              <div class="settings-row__control">
                <span
                  class={[
                    "skeleton settings-loading-skeleton__control",
                    { "settings-loading-skeleton__control--wide": index % 2 === 0 },
                  ]}
                />
              </div>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
