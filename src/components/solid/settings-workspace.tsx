import type { JSX } from "@solidjs/web";


export function SettingsWorkspace(props: {
  children?: JSX.Element;
  fillHeight?: boolean;
  id?: string;
}) {
  return (

      <section
        class={["settings-workspace", { "settings-workspace--fill-height": props.fillHeight }]}
        id={props.id}
      >
        <div class="settings-workspace__body">{props.children}</div>
      </section>

  );
}
