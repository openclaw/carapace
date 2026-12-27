import type { JSX } from "@solidjs/web";
import { createMemo, Show, type Accessor } from "solid-js";
import { PickerContent } from "./select-picker-view.tsx";
import type { PickerOption, PickerInteractionHandle } from "./select-picker-types.ts";
import { Icon, type IconName } from "./solid/icon.tsx";
import { MenuHeading } from "./solid/menu-heading.tsx";
import { AgentAvatar } from "./agent-avatar.tsx";
import type { Person } from "./avatar.tsx";

export type AgentOption = PickerOption & {
  person: Person;
  icon?: IconName;
  badge?: string;
};

export function AgentPicker(props: {
  agents: readonly AgentOption[];
  value: string | null;
  onChange: (value: string) => void;
  label?: string;
  variant?: "default" | "compact";
  placeholder?: string;
  initialOpen?: boolean;
  disabled?: boolean;
  menuLabel?: string;
  triggerAttrs?: (attrs: JSX.ButtonHTMLAttributes<HTMLButtonElement>) => typeof attrs;
  interactionRef?: (handle: PickerInteractionHandle | undefined) => void;
  focusTargetsRef?: (read: () => readonly HTMLElement[]) => void;
}) {
    let host!: HTMLElement;
    const selected = createMemo(() => props.agents.find(option => option.value === props.value));
    const triggerOption = selected;
    const label = () => selected()?.label ?? (props.placeholder || "No agents");
    const accessibleLabel = () => [label(), selected()?.badge].filter(Boolean).join(", ");
    function Avatar(p: { option: AgentOption }) {
      return (
        <Show when={p.option.icon}
          fallback={<AgentAvatar person={p.option.person} class="agent-select__avatar" decorative />}>
          {(icon) => (
            <span class="agent-select__avatar agent-select__avatar--icon" aria-hidden="true">
              <Icon name={icon()} />
            </span>
          )}
        </Show>
      );
    }
    function OptionRow(row: {
      option: Accessor<AgentOption>;
      attributes: Accessor<JSX.HTMLAttributes<HTMLDivElement>>;
    }) {
      const isSelected = () => row.option().value === props.value;
      return (
        <div
          {...row.attributes()}
          {...{ value: row.option().value }}
          class={[row.attributes().class, "oc-menu-item", "agent-select__option"]}
          data-agent-option=""
          data-selected={isSelected() ? "" : undefined}
          aria-label={[row.option().label, row.option().description, row.option().badge]
            .filter(Boolean)
            .join(", ")}
        >
          <span class="oc-menu-item__icon">
            <Avatar option={row.option()} />
          </span>
          <span class="oc-menu-item__label">
            <span class="agent-select__option-copy">
              <span class="agent-select__option-heading">
                <span class="agent-select__option-label">{row.option().label}</span>
                <Show when={row.option().badge}>
                  <span class="agent-select__badge">{row.option().badge}</span>
                </Show>
              </span>
              <Show when={row.option().description}>
                <span class="agent-select__option-description">{row.option().description}</span>
              </Show>
            </span>
          </span>
          <span class="oc-menu-item__details">
            <span class="agent-select__option-state" aria-hidden="true">
              <Show when={isSelected()}>
                <span class="agent-select__option-check">
                  <Icon name="check" />
                </span>
              </Show>
            </span>
          </span>
        </div>
      );
    }
    const renderers = {
      menuClass: "oc-menu agent-select__menu",
      header: (
        <Show when={props.menuLabel}>
          <MenuHeading label={props.menuLabel} />
        </Show>
      ),
      trigger: (
        attributes: Accessor<JSX.ButtonHTMLAttributes<HTMLButtonElement>>,
        triggerRef: (element: HTMLButtonElement) => void,
      ) => (
        <button
          ref={triggerRef}
          {...(props.triggerAttrs?.(attributes()) ?? attributes())}
          class="agent-select__trigger"
          aria-label={
            props.label
              ? `${props.label}: ${accessibleLabel()}`
              : accessibleLabel()
          }
        >
          <Show when={triggerOption()}>{(option) => <Avatar option={option()} />}</Show>
          <span class="agent-select__label">{label()}</span>
          <Show when={selected()?.badge}>
            <span class="agent-select__badge">{selected()?.badge}</span>
          </Show>
          <span class="agent-select__chevron" aria-hidden="true">
            <Icon name="chevronDown" />
          </span>
        </button>
      ),
      option: (
        attributes: Accessor<JSX.HTMLAttributes<HTMLDivElement>>,
        option: Accessor<AgentOption>,
      ) => <OptionRow option={option} attributes={attributes} />,
    };
    return (
      <openclaw-agent-select ref={el => (host=el)}>
      <div class={["agent-select", { "agent-select--compact": props.variant === "compact" }]}>
        <PickerContent
          host={host} initialOpen={props.initialOpen}
          params={{
            get label() {
              return props.menuLabel || props.label || label();
            },
            get value() {
              return selected()?.value ?? null;
            },
            get options() {
              return props.agents;
            },
            get disabled() {
              return !!props.disabled || props.agents.length === 0;
            },
            searchable: true,
            phoneSheet: true,
            windowed: () => "",
            showOptionTooltips: false,
            get interactionRef() {
              return props.interactionRef;
            },
            focusRef: (handle) =>
              props.focusTargetsRef?.(() =>
                handle.elements().filter((element) => element.tabIndex >= 0),
              ),
            onChange: (value) => {
              if (
                !props.disabled &&
                value !== props.value &&
                props.agents.some((option) => option.value === value && !option.disabled)
              ) {
                props.onChange(value);
              }
            },
          }}
          renderers={renderers}
        />
      </div>
      </openclaw-agent-select>
    );
}
