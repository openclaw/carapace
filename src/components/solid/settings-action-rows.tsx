import { nextSettingsRadioName } from "./settings-id.ts";
import { dynamic, type JSX } from "@solidjs/web";
import { handleNavigationClick } from "../../lib/navigation-click.ts";
import { Icon } from "./icon.tsx";
import type { SettingsToggleControl } from "./settings-ui.types.ts";
import { SettingsRowText, type SettingsRowIdentity, type SettingsRowProps } from "./settings-row.tsx";
import { Switch } from "./switch.tsx";

export function SettingsNavRow(
  props: Omit<SettingsRowProps, "stacked" | "stackedOnNarrow"> & {
    href?: string;
    onClick: () => void;
  },
) {
  const Row = dynamic(() => (props.href ? "a" : "button"));
  return (
    <Row
      type={props.href ? undefined : "button"}
      href={props.href}
      class="settings-row settings-row--nav"
      id={props.setting}
      data-settings-info={props.info ? "" : undefined}
      onClick={(event: MouseEvent) =>
        props.href ? handleNavigationClick(event, props.onClick) : props.onClick()
      }
    >
      <SettingsRowText
        id={props.setting && `${props.setting}-title`}
        title={props.title}
        description={props.description}
      />
      <div class="settings-row__control">
        {props.control}
        <span class="settings-row__chevron">
          <Icon name="chevronRight" />
        </span>
      </div>
    </Row>
  );
}

export function SettingsToggleRow(
  props: SettingsToggleControl &
    Pick<JSX.HTMLAttributes<HTMLDivElement>, "onFocus" | "onFocusOut"> &
    SettingsRowIdentity & {
      inputRef?: (element: HTMLInputElement) => void;
      icon?: JSX.Element;
      title: JSX.Element;
      ariaLabel?: JSX.Element;
      description?: JSX.Element;
      actions?: JSX.Element;
      controlClass?: string;
    },
) {
  const generatedTitleId = nextSettingsRadioName();
  const titleId = () => (props.setting ? `${props.setting}-title` : generatedTitleId);
  let input: HTMLInputElement | undefined;
  return (
    <div
      id={props.setting}
      data-settings-info={props.info ? "" : undefined}
      class="settings-row settings-row--toggle"
      onFocus={props.onFocus}
      onFocusOut={props.onFocusOut}
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest(".settings-toggle, a, button, input, select, textarea")
        ) {
          return;
        }
        if (!input || input.matches(":disabled") || props.disabled || props.saving) {
          return;
        }
        input.click();
      }}
    >
      {props.icon}
      <SettingsRowText id={titleId()} title={props.title} description={props.description} />
      <div class={["settings-row__control", props.controlClass]}>
        {props.actions}
        <Switch
          {...props}
          ariaLabel={undefined}
          inputRef={(element) => {
            input = element;
            props.inputRef?.(element);
          }}
          label={props.ariaLabel}
          ariaLabelledBy={props.ariaLabel == null ? titleId() : undefined}
        />
      </div>
    </div>
  );
}
