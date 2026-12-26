import { createGhosttyTerminal } from "@openclaw/libterminal/browser";
import { terminalUiFixtures } from "./terminal-fixtures/terminal-ui-fixtures.js";
import { previewTerminalOptions } from "./terminal-runtime.js";

function decodeBase64(value) {
  const binary = globalThis.atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function clearReplay(controller) {
  controller.write(new TextEncoder().encode("\u001b[2J\u001b[3J\u001b[H"));
}

export async function mountTerminalReplay(host, fixture, signal, createTerminal = createGhosttyTerminal) {
  host.dataset.terminalReplayState = "loading";
  try {
    const { columns, rows } = fixture;
    const controller = await createTerminal(
      previewTerminalOptions(host, { columns, rows, readOnly: true, signal }),
    );
    if (signal.aborted) return;
    clearReplay(controller);
    controller.write(decodeBase64(fixture.data));
    host.dataset.terminalReplayState = "ready";
    const button = host.closest(".terminal-runtime-capture")?.querySelector("[data-terminal-replay-again]");
    if (!button) return;
    let playing = false;
    button.hidden = false;
    button.addEventListener("click", async () => {
      if (playing) return;
      playing = true;
      try {
        await animateReplay(controller, fixture, signal);
      } finally {
        playing = false;
      }
    }, { signal });
  } catch (error) {
    if (signal.aborted) return;
    host.dataset.terminalReplayState = "error";
    const fallback = host.parentElement?.querySelector("[data-terminal-replay-error]");
    if (fallback) fallback.hidden = false;
    console.error("Failed to render terminal capture", error);
  }
}

// Re-streams the capture in small timed slices so the reader can watch the
// runtime paint the frame instead of receiving it as a still image.
async function animateReplay(controller, fixture, signal) {
  const bytes = decodeBase64(fixture.data);
  clearReplay(controller);
  const slice = Math.max(256, Math.ceil(bytes.byteLength / 48));
  for (let offset = 0; offset < bytes.byteLength; offset += slice) {
    if (signal.aborted) return;
    controller.write(bytes.subarray(offset, offset + slice));
    await new Promise((resolve) => setTimeout(resolve, 28));
  }
}

export function bindTerminalReplays(root, signal) {
  for (const host of root.querySelectorAll("[data-terminal-replay]")) {
    const fixture = terminalUiFixtures[host.dataset.terminalReplay];
    if (!fixture) {
      host.dataset.terminalReplayState = "error";
      continue;
    }
    void mountTerminalReplay(host, fixture, signal);
  }
}
