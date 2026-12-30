import type { JSX } from "@solidjs/web";
import { children, Show } from "solid-js";

export type SettingIdentifier = string;

export type SettingsRowIdentity = {
  setting?: SettingIdentifier;
  info?: true;
};

export type SettingsRowProps = SettingsRowIdentity & {
  title: JSX.Element;
  description?: JSX.Element;
  control?: JSX.Element;
  controlPending?: boolean;
  carapace?: boolean;
  stacked?: boolean;
  stackedOnNarrow?: boolean;
  nested?: boolean;
};

export function SettingsRowText(
  props: Pick<SettingsRowProps, "title" | "description" | "carapace"> & { id?: string },
) {
  return (
    <div class={["settings-row__text", { "oc-settings-row-content": props.carapace }]}>
      <span
        id={props.id}
        class={["settings-row__title", { "oc-settings-row-title": props.carapace }]}
      >
        {props.title}
      </span>
      <Show when={props.description}>
        <span class={["settings-row__desc", { "oc-settings-row-description": props.carapace }]}>
          {props.description}
        </span>
      </Show>
    </div>
  );
}

export function SettingsRow(props: SettingsRowProps & { role?: "alert" | "status" }) {
  const control = children(() => props.control);
  return (
    <div
      class={[
        "settings-row",
        {
          "settings-row--stacked": props.stacked,
          "settings-row--stacked-on-narrow": props.stackedOnNarrow,
          "settings-row--nested": props.nested,
          "oc-settings-row": props.carapace,
          "oc-settings-row-stacked": props.carapace && props.stacked,
        },
      ]}
      id={props.setting}
      data-settings-info={props.info ? "" : undefined}
      role={props.role}
    >
      <SettingsRowText
        id={props.setting && `${props.setting}-title`}
        title={props.title}
        description={props.description}
        carapace={props.carapace}
      />
      <Show when={control() !== undefined && control() !== null && control() !== false}>
        <div
          class={[
            "settings-row__control",
            {
              "oc-settings-row-control": props.carapace,
              "settings-row__control--pending": props.controlPending,
              skeleton: props.controlPending,
            },
          ]}
          aria-busy={props.controlPending ? "true" : undefined}
          inert={props.controlPending}
        >
          {control()}
        </div>
      </Show>
    </div>
  );
}
