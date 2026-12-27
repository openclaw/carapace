import { EmbedPanel } from "@openclaw/carapace";
import { PageComposition } from "./usage.tsx";
import { SessionScene } from "./sessions.tsx";
import { PluginExample, ChannelsExample, LabsExample, LogExample } from "./settings.tsx";
import { ChatScene } from "./chat.tsx";
import { AutomationEmpty } from "./automation.tsx";
import { SetupExample, HostStatus } from "./connection.tsx";
import { WorkshopExample } from "./workshop.tsx";
import { BoardExample } from "./board.tsx";
import { NavigationScene } from "./navigation.tsx";
import { writeScenario, type Scenario } from "./scenario.ts";
export function ProductScene(props: { s: Scenario }) {
  const s = props.s,
    v = s.state;
  switch (s.id) {
    case 29:
    case 31:
    case 32:
    case 33:
    case 34:
    case 35:
      return <ChatScene s={s} />;
    case 36:
      return <SetupExample s={s} />;
    case 37:
      return <PluginExample s={s} />;
    case 38:
      return <BoardExample s={s} />;
    case 39:
      return <LogExample s={s} />;
    case 40:
      return <AutomationEmpty edit paused={v === 1} failed={v === 2} long={s.long} />;
    case 41:
      return (
        <EmbedPanel
          state={v === 2 ? "error" : v === 1 ? "loading" : "ready"}
          title="Plugin panel unavailable"
          description="The plugin that owns this tab is not active on the connected gateway, or it did not provide a panel."
        >
          {import.meta.hot || location.protocol === "file:" ? (
            <div class="specimen plugin-tab-embed__frame" data-id="38" data-embedded="">
              <div class="specimen-inner">
                <BoardExample s={{ ...s, id: 38, state: 0 }} />
              </div>
            </div>
          ) : (
            <iframe
              class="plugin-tab-embed__frame"
              sandbox="allow-scripts"
              title="Workboard"
              src={"./canvas.html?" + writeScenario({ ...s, id: 38, state: 0 }) + "&embedded=1"}
            />
          )}
        </EmbedPanel>
      );
    case 42:
      return <LabsExample s={s} />;
    case 43:
      return <SessionScene s={s} />;
    case 44:
      return <ChannelsExample s={s} />;
    case 45:
      return <WorkshopExample s={s} />;
    case 46:
      return <HostStatus s={s} initial={v} />;
    case 47:
      return <PageComposition s={s} />;
    default:
      return <NavigationScene s={s} />;
  }
}
