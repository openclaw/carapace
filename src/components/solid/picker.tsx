import { PickerContent } from "../select-picker-view.tsx";
import type { PickerOption, PickerParams } from "../select-picker-types.ts";
import "../../styles/select-picker.css";
export type { PickerOption, PickerParams } from "../select-picker-types.ts";
export function Picker<T extends PickerOption>(props: PickerParams<T>) {
  let host!: HTMLElement;
  return (
    <openclaw-select-picker
      class={["settings-select picker-select", { "picker-select--sheet": props.sheet }]}
      style={{ width: "100%", "min-width": "min(138px, 100%)" }}
      ref={(el) => (host = el)}
    >
      <PickerContent host={host} params={props} />
    </openclaw-select-picker>
  );
}
