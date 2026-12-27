import { Icon } from "./icon.tsx";

export function SettingsSecretInput(props: {
  ariaLabel: string;
  value: string;
  placeholder?: string;
  visible: boolean;
  disabled?: boolean;
  toggleLabel: string;
  onInput: (next: string) => void;
  onToggle: () => void;
}) {
  return (
    <span class="settings-secret">
      <input
        class="settings-input"
        type={props.visible ? "text" : "password"}
        aria-label={props.ariaLabel}
        autocomplete="off"
        spellcheck="false"
        value={props.value}
        placeholder={props.placeholder ?? ""}
        disabled={props.disabled}
        onInput={(event) => props.onInput(event.currentTarget.value)}
      />
      <button
        type="button"
        class="settings-secret__toggle"
        aria-label={props.toggleLabel}
        aria-pressed={props.visible ? "true" : "false"}
        disabled={props.disabled}
        onClick={() => props.onToggle()}
      >
        <Icon name={props.visible ? "eye" : "eyeOff"} />
      </button>
    </span>
  );
}
