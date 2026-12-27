import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Button } from "../components/controls.tsx";
import { SettingsSection } from "../components/solid/settings-ui.tsx";
export function EmbedPanel(p: {
  state: "loading" | "error" | "ready";
  children: JSX.Element;
  title: string;
  description: string;
}) {
  return (
    <Show
      when={p.state !== "loading"}
      fallback={
        <section
          class="lazy-view-state lazy-view-state--loading"
          role="status"
          aria-label="Loading…"
          aria-live="polite"
        >
          <div class="loading-skeleton">
            <div class="loading-skeleton__header" aria-hidden="true">
              <div class="skeleton loading-skeleton__avatar" />
              <div class="skeleton skeleton-line loading-skeleton__title" />
            </div>
            <div class="loading-skeleton__messages" aria-hidden="true">
              <div class="loading-skeleton__message loading-skeleton__message--user">
                <div class="skeleton skeleton-line" />
                <div class="skeleton skeleton-line skeleton-line--medium" />
              </div>
              <div class="loading-skeleton__message">
                <div class="skeleton loading-skeleton__avatar" />
                <div class="skeleton skeleton-line" />
                <div class="skeleton skeleton-line skeleton-line--long" />
                <div class="skeleton skeleton-line skeleton-line--medium" />
              </div>
            </div>
            <div class="skeleton loading-skeleton__composer" aria-hidden="true" />
          </div>
        </section>
      }
    >
      <Show
        when={p.state === "ready"}
        fallback={
          <section class="card lazy-view-state" role="status">
            <div class="card-title">{p.title}</div>
            <div class="card-sub">{p.description}</div>
          </section>
        }
      >
        <section class="plugin-tab-embed">{p.children}</section>
      </Show>
    </Show>
  );
}
export function Preferences(p: {
  title?: string;
  description?: string;
  children: JSX.Element;
  status?: string;
  error?: string;
  retry?: () => void;
  discard?: () => void;
  retrying?: boolean;
}) {
  return (
    <section class="settings-stack">
      <SettingsSection title={p.title} description={p.description}>
        {p.children}
      </SettingsSection>
      <Show when={p.status || p.error}>
        <div class="settings-save-status">
          <div
            class={[
              "settings-save-indicator",
              {
                "settings-save-indicator--transient": !p.error,
                "settings-save-indicator--failure": !!p.error,
                "settings-save-indicator--retrying": p.retrying,
              },
            ]}
            aria-busy={p.retrying ? "true" : undefined}
            role="status"
            aria-live="polite"
          >
            <Show when={p.error} fallback={<span>{p.status}</span>}>
              <span class="settings-save-indicator__title">
                {p.retrying ? p.status : "Settings save needs attention"}
              </span>
              <p class="settings-save-indicator__reason">{p.error}</p>
              <div class="settings-save-indicator__actions">
                <Show when={p.retry}>
                  <Button
                    disabled={p.retrying}
                    class="settings-save-indicator__action"
                    size="sm"
                    kind="primary"
                    onClick={() => p.retry?.()}
                  >
                    Retry
                  </Button>
                </Show>
                <Show when={p.discard}>
                  <Button
                    disabled={p.retrying}
                    class="settings-save-indicator__action"
                    size="sm"
                    kind="ghost"
                    onClick={() => p.discard?.()}
                  >
                    Discard changes
                  </Button>
                </Show>
              </div>
            </Show>
          </div>
        </div>
      </Show>
    </section>
  );
}
