import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { Icon, type IconName } from "./solid/icon.tsx";

type ActionProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "class" | "children"> & {
  kind?: "secondary" | "primary" | "danger" | "ghost";
  size?: "md" | "sm" | "xs";
  busy?: boolean;
  icon?: IconName;
  children: JSX.Element;
  class?: string;
};
export function Button(props: ActionProps) {
  const rest = omit(props, "kind", "size", "icon", "children", "busy", "type", "disabled", "class");
  return (
    <button
      {...rest}
      type={props.type ?? "button"}
      disabled={props.disabled || props.busy}
      aria-busy={props.busy ? "true" : undefined}
      class={[
        "btn",
        props.class,
        {
          primary: props.kind === "primary",
          danger: props.kind === "danger",
          "btn--ghost": props.kind === "ghost",
          "btn--sm": props.size === "sm",
          "btn--xs": props.size === "xs",
        },
      ]}
    >
      <Show when={props.icon}>{(name) => <Icon name={name()} />}</Show>
      {props.children}
    </button>
  );
}
