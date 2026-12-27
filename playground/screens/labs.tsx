import { For, Show, createSignal, onCleanup } from "solid-js";
import {
  SettingsPageHeader,
  LearnMoreLink,
  SettingsPage,
  SettingsWorkspace,
  SettingsRow,
  SettingsToggleRow,
  SettingsSelect,
  Preferences,
  Button,
  Dialog,
  InlineAlert,
} from "@openclaw/carapace";
import { labs } from "./samples.ts";
import { longText } from "../data.ts";
declare module "@solidjs/web" {
  namespace JSX {
    interface IntrinsicElements {
      "openclaw-labs-page": HTMLAttributes<HTMLElement>;
    }
  }
}
type Change = { kind: "toggle"; index: number; value: boolean } | { kind: "model"; value: string };
type Outcome = "loading" | "idle" | "pending" | "rejected" | "retrying" | "saved";
const predictionOptions = [
  { value: "utility", label: "Utility model (recommended)" },
  { value: "conversation", label: "Session model" },
  { value: "default", label: "Default model" },
];

export function createLabSettings(scenario: string, initial: Outcome = "idle") {
  const readOnly = scenario === "readonly";
  let rejectNext = scenario === "reject";
  const [accepted, save] = createSignal<boolean[]>(labs.map((x) => x.active));
  const [model, setModel] = createSignal("utility");
  const [outcome, status] = createSignal<Outcome>(scenario === "loading" ? "loading" : initial);
  const loading = () => outcome() === "loading";
  const [pending, prepare] = createSignal<Change>({ kind: "toggle", index: 0, value: true });
  const busy = () => outcome() === "pending" || outcome() === "retrying";
  const failed = () => outcome() === "rejected" || outcome() === "retrying";
  const target = () => {
    const change = pending();
    return change.kind === "toggle" ? change.index : -1;
  };
  let timer: number | undefined;
  if (loading()) timer = window.setTimeout(() => status("idle"), 2400);
  onCleanup(() => clearTimeout(timer));
  function write(change: Change, retry = false) {
    if (readOnly || loading() || busy() || failed() !== retry) return;
    clearTimeout(timer);
    prepare(change);
    status(retry ? "retrying" : "pending");
    timer = window.setTimeout(() => {
      if (rejectNext) {
        rejectNext = false;
        status("rejected");
        return;
      }
      if (change.kind === "model") setModel(change.value);
      else save((list) => list.map((v, i) => (change.index === i ? change.value : v)));
      status("saved");
      timer = window.setTimeout(() => status("idle"), 2400);
    }, 550);
  }
  function discard() {
    if (outcome() === "rejected") status("idle");
  }
  const checked = (i: number) => {
    const change = pending();
    return busy() && change.kind === "toggle" && change.index === i ? change.value : accepted()[i] ?? false;
  };
  const value = () => {
    const change = pending();
    return busy() && change.kind === "model" ? change.value : model();
  };
  return {
    outcome,
    loading,
    busy,
    readOnly,
    failed,
    checked,
    accepted,
    target,
    value,
    discard,
    write,
    retry: () => write(pending(), true),
  };
}
type LabSettings = ReturnType<typeof createLabSettings>;

export function LabControls(p: { owner: LabSettings; long?: boolean; complete?: boolean }) {
  const store = p.owner;
  const [confirm, setConfirm] = createSignal(false);
  const restore = () => {
    setConfirm(false);
    store.discard();
  };
  return (
    <>
      <Preferences
        status={store.busy() ? "Saving…" : store.outcome() === "saved" ? "Saved" : undefined}
        error={
          store.failed()
            ? "Could not save this setting. Your previous value is still active."
            : undefined
        }
        retry={store.retry}
        retrying={store.outcome() === "retrying"}
        discard={() => setConfirm(true)}
      >
        <For each={labs}>
          {(item, i) => (
            <>
              <Show
                when={
                  i() !== 0 ||
                  (!store.loading() && !(store.outcome() === "rejected" && store.target() === 0))
                }
                fallback={
                  <SettingsRow
                    info
                    title={item.title}
                    description={
                      <>
                        {p.long ? longText : item.summary}{" "}
                        <span role="status">
                          {store.loading()
                            ? "Loading setting…"
                            : "Couldn’t load this setting. Reconnect or refresh to try again."}
                        </span>
                      </>
                    }
                    control={
                      <Button size="sm" disabled={store.loading()} onClick={restore}>
                        Refresh configuration
                      </Button>
                    }
                  />
                }
              >
                <SettingsToggleRow
                  title={item.title}
                  description={
                    <>
                      {p.long ? longText : item.summary}
                      <Show when={p.complete && i() === 0 && store.accepted()[0]}>
                        <br />
                        Preference saved.
                      </Show>
                    </>
                  }
                  checked={store.checked(i())}
                  saving={store.busy() && store.target() === i()}
                  disabled={
                    store.loading() ||
                    store.readOnly ||
                    store.outcome() === "rejected" ||
                    (store.busy() && store.target() !== i())
                  }
                  onChange={(on) => {
                    store.write({ kind: "toggle", index: i(), value: on });
                    return false;
                  }}
                />
              </Show>
              <Show when={p.complete && item.title === "Composer predictions"}>
                <SettingsRow
                  nested
                  title="Prediction model"
                  description="Utility uses the agent’s utility model and may try its configured fallback models. Session uses the current session model; Default uses the agent’s configured primary model. Without a utility model, Utility skips predictions."
                  control={
                    <SettingsSelect
                      aria-label="Prediction model"
                      options={predictionOptions}
                      value={store.value()}
                      disabled={store.loading() || store.readOnly || store.failed() || store.busy()}
                      onChange={(e) => store.write({ kind: "model", value: e.currentTarget.value })}
                    />
                  }
                />
              </Show>
            </>
          )}
        </For>
      </Preferences>
      <Show when={confirm()}>
        <Dialog
          title="Discard unsaved changes?"
          onClose={() => setConfirm(false)}
          actions={
            <>
              <Button onClick={() => setConfirm(false)}>Cancel</Button>
              <Button kind="danger" onClick={restore}>
                Discard changes
              </Button>
            </>
          }
        >
          Edits that didn't save are lost, and settings reload from the Gateway.
        </Dialog>
      </Show>
    </>
  );
}

export function LabsPage(p: { owner: LabSettings }) {
  return (
    <openclaw-labs-page class="screen-labs">
      <SettingsPageHeader
        title="Labs"
        subtitle={
          <>
            Labs contains experimental capabilities that may change, break, or disappear between
            releases.{" "}
            <LearnMoreLink url="https://docs.openclaw.ai/concepts/experimental-features" />
          </>
        }
      />
      <SettingsWorkspace>
        <SettingsPage>
          <Show when={p.owner.readOnly}>
            <InlineAlert role="note" tone="info">
              You can view these settings, but only admins can change them.
            </InlineAlert>
          </Show>
          <LabControls owner={p.owner} complete />
        </SettingsPage>
      </SettingsWorkspace>
    </openclaw-labs-page>
  );
}
