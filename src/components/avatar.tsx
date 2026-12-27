import { fnv1aUtf16 } from "../lib/fnv1a.ts";
import { createSignal, For, Show } from "solid-js";

export type Person = {
  name: string;
  image?: string;
  initials?: string;
  emoji?: string;
  color?: string;
  presence?: "online" | "idle" | "offline";
};
export function Avatar(props: { person: Person; size?: number; decorative?: boolean }) {
  const [failedImage, setFailedImage] = createSignal<string>();
  const image = () => props.person.image === failedImage() ? undefined : props.person.image;
  const label = () =>
    props.person.name + (props.person.presence ? ", " + props.person.presence : "");
  return (
    <span
      class="cp-avatar"
      role={props.decorative ? undefined : "img"}
      aria-label={props.decorative ? undefined : label()}
      aria-hidden={props.decorative ? "true" : undefined}
      style={{
        "--cp-avatar": (props.size ?? 32) + "px",
        "--cp-person": props.person.color ?? "#4e327c",
      }}
    >
      {props.person.initials ??
        props.person.name
          .split(/\s+/)
          .slice(0, 2)
          .map((s) => s[0])
          .join("")
          .toUpperCase()}
      <Show when={image()}>
        {(src) => <img alt="" src={src()} onError={() => setFailedImage(src())} />}
      </Show>
      <Show when={props.person.presence}>
        <i data-presence={props.person.presence} />
      </Show>
    </span>
  );
}
function PresenceAvatar(p: { person: Person }) {
  const [failed, fail] = createSignal<string>();
  const image = () => (p.person.image !== failed() ? p.person.image : undefined);
  const initials = () =>
    p.person.initials ??
    p.person.name
      .trim()
      .split(/\s+/u)
      .slice(0, 2)
      .map((part) => Array.from(part)[0])
      .join("")
      .toUpperCase();
  const color = () => p.person.color ?? "hsl(" + (fnv1aUtf16(p.person.name) % 360) + " 48% 42%)";
  return (
    <openclaw-tooltip prop:content={p.person.name}>
      <span class="viewer-facepile__tooltip-anchor">
        <span
          class={["viewer-avatar viewer-avatar--session", { "is-fallback": !image() }]}
          aria-label={p.person.name}
          data-avatar-state={image() ? "loaded" : "none"}
          style={{ "--viewer-avatar-color": color() }}
        >
          <Show when={image()}>
            {(src) => <img src={src()} decoding="async" alt="" onError={() => fail(src())} />}
          </Show>
          <span class={{ "viewer-avatar__fallback": !!image() }} style={{ background: color() }}>
            <span class="viewer-avatar__initials">{initials()}</span>
          </span>
        </span>
      </span>
    </openclaw-tooltip>
  );
}
export function Facepile(props: { people: readonly Person[]; limit?: number }) {
  const limit = () => Math.max(0, props.limit ?? 3);
  const extra = () => props.people.slice(limit());
  const label = () =>
    extra()
      .map((p) => p.name)
      .join("\n");
  return (
    <Show when={props.people.length > 0}>
      <span
        class="viewer-facepile viewer-facepile--session"
        data-viewer-count={props.people.length}
        aria-label={props.people.map((p) => p.name).join(", ")}
      >
        <For each={props.people.slice(0, limit())}>{(p) => <PresenceAvatar person={p} />}</For>
        <Show when={extra().length > 0}>
          <openclaw-tooltip prop:content={label()}>
            <span class="viewer-avatar viewer-avatar--overflow" aria-label={label()}>
              +{extra().length}
            </span>
          </openclaw-tooltip>
        </Show>
      </span>
    </Show>
  );
}
