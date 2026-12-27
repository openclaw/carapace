import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Icon, type IconName } from "./solid/icon.tsx";

export function Badge(props: {
  tone?: "ok" | "warn" | "danger" | "accent" | "muted";
  children: JSX.Element;
  icon?: IconName;
}) {
  return (
    <span
      class={[
        {
          chip: props.tone !== "danger" && props.tone !== "accent",
          "chip-ok": props.tone === "ok",
          "chip-warn": props.tone === "warn",
          "settings-status settings-status--danger": props.tone === "danger",
          "settings-status settings-status--accent": props.tone === "accent",
        },
      ]}
    >
      <Show when={props.icon}>{(n) => <Icon name={n()} />}</Show>
      {props.children}
    </span>
  );
}
export function Group(props: {
  title?: JSX.Element;
  description?: JSX.Element;
  action?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <section class="card">
      <Show when={props.title || props.description || props.action}>
        <div class="row">
          <div>
            <Show when={props.title}>
              <div class="card-title">{props.title}</div>
            </Show>
            <Show when={props.description}>
              <div class="card-sub">{props.description}</div>
            </Show>
          </div>
          {props.action}
        </div>
      </Show>
      {props.children}
    </section>
  );
}
export function Progress(props: { value?: number; label: string }) {
  return (
    <progress
      style={{ width: "100%", "accent-color": "var(--accent)" }}
      aria-label={props.label}
      max={100}
      value={props.value}
    />
  );
}
