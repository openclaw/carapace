import { createSignal, Show } from "solid-js";
import type { Person } from "./avatar.tsx";

export function AgentAvatar(props: { person: Person; class?: string; decorative?: boolean }) {
  const [failed, markFailed] = createSignal<string>();
  const image = () => (props.person.image === failed() ? undefined : props.person.image);
  const alt = () => (props.decorative ? undefined : props.person.name);
  return (
    <span
      data-avatar-state={image() ? "loaded" : "none"}
      class={["identity-avatar--agent", props.class, { "is-fallback": !image() }]}
      role={alt() ? "img" : undefined}
      aria-label={alt()}
      aria-hidden={alt() ? undefined : "true"}
    >
      <Show when={image()}>
        {(source) => (
          <img
            class="identity-avatar__image"
            src={source()}
            decoding="async"
            alt=""
            onError={() => markFailed(source())}
          />
        )}
      </Show>
      <span class="identity-avatar__fallback">
        <span
          class="identity-avatar__text"
          data-avatar={props.person.emoji ?? props.person.initials ?? props.person.name.slice(0, 1)}
        />
      </span>
    </span>
  );
}
