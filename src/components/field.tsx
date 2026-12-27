import type { JSX } from "@solidjs/web";
import { createUniqueId, Show, omit } from "solid-js";
import { Icon } from "./solid/icon.tsx";
import { IconButton } from "./solid/icon-button.tsx";

type FieldProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "class" | "children"> & {
  label: string;
  hint?: string;
  error?: string;
};
export function Field(props: FieldProps) {
  const id = createUniqueId();
  const attrs = omit(props, "label", "hint", "error", "id");
  return (
    <div class="field cp-field">
      <label for={props.id ?? id}>{props.label}</label>
      <input
        {...attrs}
        class="settings-input"
        id={props.id ?? id}
        aria-invalid={props.error ? "true" : undefined}
        aria-describedby={props.error || props.hint ? id + "-message" : undefined}
      />
      <Show when={props.error || props.hint}>
        <small
          id={id + "-message"}
          class={{ "cp-invalid": !!props.error }}
          role={props.error ? "alert" : undefined}
        >
          {props.error || props.hint}
        </small>
      </Show>
    </div>
  );
}
export function SearchField(props: {
  value: string;
  placeholder: string;
  label?: string;
  onInput: (s: string) => void;
  disabled?: boolean;
  autofocus?: boolean;
}) {
  let input!: HTMLInputElement;
  const clear = () => {
    props.onInput("");
    input.focus();
  };
  return (
    <div class="cp-search">
      <Icon name="search" />
      <input
        ref={(el) => (input = el)}
        disabled={props.disabled}
        type="search"
        autocomplete="off"
        aria-label={props.label ?? props.placeholder}
        placeholder={props.placeholder}
        autofocus={props.autofocus}
        value={props.value}
        onInput={(e) => props.onInput(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && props.value) {
            e.preventDefault();
            e.stopPropagation();
            clear();
          }
        }}
      />
      <Show when={props.value}>
        <IconButton
          icon="circleX"
          size={28}
          label="Clear search"
          tooltip={false}
          disabled={props.disabled}
          onClick={clear}
        />
      </Show>
    </div>
  );
}
