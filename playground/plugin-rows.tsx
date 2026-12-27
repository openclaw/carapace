import { Show, createSignal, onSettled } from "solid-js";
import {
  Avatar,
  Button,
  Icon,
  SettingsGroup,
  SettingsRow,
  SettingsSection,
  SettingsStatus,
  SettingsValue,
} from "@openclaw/carapace";
import { people, longText } from "./data.ts";
import reading from "./assets/memory-reading.svg";
import "./memory-overview.css";

export function MemoryRows(p: { long: boolean }) {
  const [phase, setPhase] = createSignal<"idle" | "checking" | "ready">("idle");
  let refresh: HTMLButtonElement | undefined;
  let timer: number | undefined;
  onSettled(() => () => clearTimeout(timer));
  function check(button: HTMLButtonElement) {
    if (phase() === "checking") return;
    setPhase("checking");
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (document.activeElement === button) refresh?.focus();
      setPhase("ready");
      timer = window.setTimeout(() => setPhase("idle"), 30_000);
    }, 600);
  }
  return (
    <div class="settings-page memory-overview">
      <SettingsGroup>
        <div class="memory-overview__status">
          <div class="memory-overview__lobster">
            <img src={reading} class="lobster-pet__svg" alt="" />
          </div>
          <div class="memory-overview__status-copy">
            <h2>Memory is awake</h2>
            <p>Memory Core · hybrid search</p>
          </div>
          <div class="memory-overview__status-action">
            <Button
              kind="ghost"
              class="btn--icon refresh-button"
              ref={(el) => (refresh = el)}
              aria-label="Refresh status"
              aria-disabled={phase() === "checking" ? "true" : undefined}
              onClick={() => {
                if (phase() === "checking") return;
                clearTimeout(timer);
                setPhase("idle");
              }}
            >
              <Icon name="refresh" />
            </Button>
          </div>
        </div>
        <SettingsRow info title="Provider" control={<SettingsValue mono value="local" />} />
        <SettingsRow
          info
          title="Embeddings"
          description={
            phase() === "ready"
              ? undefined
              : p.long
                ? longText
                : "Results expire after 30 seconds. Click Test to check readiness."
          }
          control={
            <>
              <span role="status" style={{ display: "contents" }}>
                <SettingsStatus
                  kind={phase() === "ready" ? "ok" : "muted"}
                  label={
                    phase() === "ready"
                      ? "Ready"
                      : phase() === "checking"
                        ? "Checking…"
                        : "No recent check"
                  }
                />
              </span>
              <Show when={phase() !== "ready"}>
                <Button
                  size="sm"
                  aria-disabled={phase() === "checking" ? "true" : undefined}
                  onClick={(event) => check(event.currentTarget)}
                >
                  {phase() === "checking" ? "Testing…" : "Test"}
                </Button>
              </Show>
            </>
          }
        />
        <SettingsRow
          info
          title="Embedding runtime"
          control={<SettingsValue value="Local · CPU" />}
        />
      </SettingsGroup>
    </div>
  );
}

export function ProfileRows(p: { long: boolean }) {
  const [editing, edit] = createSignal(false);
  const [name, save] = createSignal(people[0].name);
  const [draft, update] = createSignal(name());
  const [advanced, expand] = createSignal(false);
  const [bio, describe] = createSignal("");
  const [savedBio, saveBio] = createSignal("");
  let first: HTMLInputElement | undefined;
  let trigger: HTMLButtonElement | undefined;
  function start() {
    update(name());
    describe(savedBio());
    expand(false);
    edit(true);
    onSettled(() => first?.focus());
  }
  function close(apply: boolean) {
    if (apply) {
      save(draft().trim());
      saveBio(bio().trim());
    }
    edit(false);
    onSettled(() => trigger?.focus());
  }
  return (
    <div class="cp-stack">
      <SettingsSection title="Nostr">
        <Show
          when={editing()}
          fallback={
            <SettingsRow
              setting="plugin.nostr.profile"
              title="Profile"
              description={[name(), savedBio(), p.long ? longText : ""].filter(Boolean).join(" · ")}
              control={
                <Button ref={(el) => (trigger = el)} size="sm" onClick={start}>
                  Edit profile
                </Button>
              }
            />
          }
        >
          <SettingsRow info title="Edit profile" description="Account · demo" />
          <SettingsRow
            info
            title="Profile picture preview"
            control={
              <Avatar
                person={{ name: draft().trim() || name(), color: people[0].color }}
                size={48}
              />
            }
          />
          <SettingsRow
            stacked
            setting="plugin.nostr.profile.name"
            title="Display name"
            control={
              <input
                ref={(el) => (first = el)}
                aria-labelledby="plugin.nostr.profile.name-title"
                class="settings-input"
                value={draft()}
                onInput={(e) => update(e.currentTarget.value)}
              />
            }
          />
          <Show when={advanced()}>
            <SettingsRow info title="Advanced" />
            <SettingsRow
              stacked
              setting="plugin.nostr.profile.about"
              title="Bio"
              control={
                <input
                  aria-labelledby="plugin.nostr.profile.about-title"
                  class="settings-input"
                  value={bio()}
                  onInput={(e) => describe(e.currentTarget.value)}
                />
              }
            />
          </Show>
        </Show>
      </SettingsSection>
      <Show when={editing()}>
        <div class="cp-line">
          <Button
            size="sm"
            aria-expanded={advanced() ? "true" : "false"}
            onClick={() => expand((v) => !v)}
          >
            {advanced() ? "Hide advanced" : "Show advanced"}
          </Button>
          <Button size="sm" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button size="sm" kind="primary" disabled={!draft().trim()} onClick={() => close(true)}>
            Apply locally
          </Button>
        </div>
      </Show>
      <small>Changes stay in this preview. Nothing is published.</small>
    </div>
  );
}
