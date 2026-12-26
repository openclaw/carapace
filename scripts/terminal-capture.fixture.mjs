import { test } from "vitest";
import { writeTuiPtyFixtureScript } from "openclaw-tui-fixture";
import { captureTerminalUi } from "./capture-terminal-ui.mjs";

// The generator embeds the receipt endpoint opened by OpenClaw's beforeAll.
// Keep every PTY inside that endpoint's lifetime, including PTY shutdown.
test("capture the terminal preview", async () => {
  const tempDir = process.env.CARAPACE_CAPTURE_DIR;
  await captureTerminalUi(tempDir, await writeTuiPtyFixtureScript(tempDir));
});
