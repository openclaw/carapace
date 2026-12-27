import { Show } from "solid-js";
import type { MenuBinding } from "./menu-machine.ts";

export function MenuNavigationError(props: { binding: MenuBinding }) {
  return (
    <Show when={props.binding.error()}>
      <p role="alert">
        {"Could not load menu navigation"}{" "}
        <button type="button" ref={props.binding.itemRef()} onClick={() => props.binding.retry()}>
          {"Retry"}
        </button>
      </p>
    </Show>
  );
}
