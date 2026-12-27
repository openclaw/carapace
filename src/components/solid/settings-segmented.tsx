import { nextSettingsRadioName } from "./settings-id.ts";
import { type JSX } from "@solidjs/web";
import { For, onSettled, Show } from "solid-js";
import type { SettingsSegmentedProps } from "./settings-ui.types.ts";

export function SettingsSegmented<T extends string>(props: SettingsSegmentedProps<T, JSX.Element>) {
  const name = nextSettingsRadioName();
  const inputs = new Map<string, HTMLInputElement>();
  const radios = () => props.options.flatMap((option) => inputs.get(option.value) ?? []);
  return (
    <Show
      when={props.mode === "buttons"}
      fallback={
        <div
          class={["settings-segmented", props.class]}
          role="radiogroup"
          aria-label={props.ariaLabel}
          aria-required={props.mode !== "buttons" && props.ariaRequired ? "true" : undefined}
          aria-describedby={props.descriptionId}
          aria-orientation="horizontal"
        >
          <For each={props.options} keyed={(option) => option.value}>
            {(option) => {
              let inputElement: HTMLInputElement;
              onSettled(() => {
                const initialValue = option().value;
                inputs.set(initialValue, inputElement);
                props.inputRef?.(initialValue, inputElement);
                return () => inputs.delete(initialValue);
              });
              return (
                <label
                  class={[
                    "settings-segmented__btn",
                    { "settings-segmented__btn--active": option().value === props.value },
                  ]}
                  title={option().title}
                  data-test-id={option().testId}
                >
                  <input
                    ref={(element) => (inputElement = element)}
                    class="settings-segmented__input"
                    type="radio"
                    name={name}
                    value={option().value}
                    checked={option().value === props.value}
                    disabled={props.disabled || option().disabled}
                    aria-disabled={props.saving ? "true" : undefined}
                    aria-label={option().ariaLabel}
                    onClick={(event) => {
                      const input = event.currentTarget;
                      if (props.disabled || props.saving) {
                        event.preventDefault();
                        return;
                      }
                      if (props.mode === "buttons" || input.matches(":disabled")) {
                        return;
                      }
                      if (option().value === props.value) {
                        props.onReselect?.(
                          option().value,
                          input.closest<HTMLElement>(".settings-segmented__btn") ?? input,
                        );
                      }
                    }}
                    onChange={(event) => {
                      const input = event.currentTarget;
                      if (props.mode === "buttons" || !input.checked) {
                        return;
                      }
                      if (
                        props.disabled ||
                        props.saving ||
                        input.matches(":disabled") ||
                        props.onChange(
                          option().value,
                          input.closest<HTMLElement>(".settings-segmented__btn") ?? input,
                        ) === false
                      ) {
                        for (const radio of radios()) {
                          radio.checked = radio.value === props.value;
                        }
                      }
                    }}
                    onKeyDown={(event) => {
                      const input = event.currentTarget;
                      const group = input.closest('[role="radiogroup"]');
                      if (!group || input.matches(":disabled")) {
                        return;
                      }
                      const rtl = getComputedStyle(group).direction === "rtl";
                      let step: number;
                      switch (event.key) {
                        case "ArrowRight":
                          step = rtl ? -1 : 1;
                          break;
                        case "ArrowLeft":
                          step = rtl ? 1 : -1;
                          break;
                        case "ArrowDown":
                          step = 1;
                          break;
                        case "ArrowUp":
                          step = -1;
                          break;
                        default:
                          return;
                      }
                      event.preventDefault();
                      if (props.disabled || props.saving) {
                        return;
                      }
                      const enabled = radios().filter((radio) => !radio.matches(":disabled"));
                      const index = enabled.indexOf(input);
                      const next = enabled[(index + step + enabled.length) % enabled.length];
                      next?.focus();
                      next?.click();
                    }}
                  />
                  {option().label}
                </label>
              );
            }}
          </For>
        </div>
      }
    >
      <SettingsSegmentedButtons {...props} />
    </Show>
  );
}

function SettingsSegmentedButtons<T extends string>(props: SettingsSegmentedProps<T, JSX.Element>) {
  return (
    <div
      class={["settings-segmented", props.class]}
      role={props.ariaLabel ? "group" : undefined}
      aria-label={props.ariaLabel}
    >
      <For each={props.options} keyed={(option) => option.value}>
        {(option) => (
          <button
            type="button"
            class={[
              "settings-segmented__btn",
              { "settings-segmented__btn--active": option().value === props.value },
            ]}
            aria-pressed={option().value === props.value ? "true" : "false"}
            aria-label={option().ariaLabel}
            data-compact-label={option().compactLabel}
            data-test-id={option().testId}
            title={option().title}
            disabled={props.disabled || option().disabled}
            aria-disabled={props.saving ? "true" : undefined}
            onClick={(event) => {
              if (props.mode !== "buttons" || props.disabled || props.saving) {
                return;
              }
              props.onClick?.(event, option().value);
              if (event.defaultPrevented || option().disabled) {
                return;
              }
              if (option().value === props.value) {
                props.onReselect?.(option().value);
              } else {
                props.onChange(option().value);
              }
            }}
          >
            {option().label}
          </button>
        )}
      </For>
    </div>
  );
}
