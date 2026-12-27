import { PageComposition } from "./usage.tsx";
import { SidebarExample } from "./sidebar.tsx";
import { RenameDemo, PaletteDemo } from "./overlays.tsx";
import { SessionScene } from "./sessions.tsx";
import { createSignal, Show } from "solid-js";
import {
  IconButton,
  SettingsSectionHelp,
  Tooltip,
  Button,
  PanelHeader,
  Group,
  SettingsStatus,
} from "@openclaw/carapace";
import { type Scenario } from "./scenario.ts";
import { longTitle } from "./data.ts";
export function NavigationScene(p: { s: Scenario }) {
  const s = p.s,
    v = s.state;
  const [open, toggle] = createSignal(v === 1);
  const [result, notify] = createSignal("");
  switch (s.id) {
    case 19:
    case 28:
    case 30:
      return <SessionScene s={s} />;
    case 20:
      if (v === 0) return <SessionScene s={s} />;
      return v === 2 ? (
        <div class="row">
          <span class="settings-row__title">Session visibility</span>
          <SettingsSectionHelp id="help-example" section="Session visibility">
            This session is private. Someone you invite can only see messages in this session.
          </SettingsSectionHelp>
        </div>
      ) : (
        <div class="row">
          <Tooltip content="Press Enter to create a session" delay={0}>
            <Button icon="plus" onClick={() => notify("New session created in preview")}>
              New session
            </Button>
          </Tooltip>
          <IconButton
            label="Search sessions"
            icon="search"
            onClick={() => notify("Search selected")}
          />
          <Show when={result()}>
            <small role="status">{result()}</small>
          </Show>
        </div>
      );
    case 21:
      return <RenameDemo s={s} />;
    case 22:
      return <SidebarExample s={s} />;
    case 23:
      return <PaletteDemo s={s} />;
    case 24:
      if (v === 0) return <SessionScene s={s} />;
      return (
        <div class="cp-stack">
          <PanelHeader
            title={v === 2 || s.long ? longTitle : "Sessions"}
            actions={
              <>
                <IconButton
                  class="rail-header__action"
                  size={28}
                  label="New session"
                  icon="messageSquarePlus"
                  onClick={() => notify("New conversation")}
                />
                <IconButton
                  class="rail-header__action"
                  size={28}
                  label="Session details"
                  icon="panelRightOpen"
                  pressed={open()}
                  onClick={() => toggle(!open())}
                />
              </>
            }
          />
          <Show when={open()}>
            <section aria-label="Session details" class="side-panel__panel" data-region="side">
              <PanelHeader
                title="Session details"
                actions={
                  <IconButton
                    class="rail-header__action"
                    label="Close panel"
                    size={28}
                    icon="x"
                    onClick={() => toggle(false)}
                  />
                }
              />
              <Group title="Review translation coverage" description="Today · 4 sessions">
                <SettingsStatus kind="ok" label="Available" />
              </Group>
            </section>
          </Show>
          <Show when={result()}>
            <span role="status">{result()}</span>
          </Show>
        </div>
      );
    case 25:
    case 26:
    case 27:
      return <PageComposition s={s} />;
  }
  return null;
}
