import { describe, expect, test } from "bun:test";
import { captureTerminalSession } from "../scripts/capture-terminal-session.mjs";

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const definition = { id: "fixture", stopAfter: "ready" };
const limits = { timeoutMs: 100, cleanupTimeoutMs: 30, paintWindowMs: 5, stopDelayMs: 20 };

function fakeSession() {
  const chunks: Uint8Array[] = [];
  let pending: ((value: IteratorResult<Uint8Array>) => void) | undefined;
  let closed = false;
  let resolveExit!: () => void;
  const exit = new Promise<void>((resolve) => { resolveExit = resolve; });
  const output = {
    [Symbol.asyncIterator]() { return this; },
    next(): Promise<IteratorResult<Uint8Array>> {
      if (chunks.length) return Promise.resolve({ done: false, value: chunks.shift()! });
      if (closed) return Promise.resolve({ done: true, value: undefined });
      return new Promise((resolve) => { pending = resolve; });
    },
  };
  const session = {
    output,
    exit,
    kills: 0,
    writes: [] as string[],
    push(text: string) {
      const chunk = encoder.encode(text);
      if (pending) { const resolve = pending; pending = undefined; resolve({ done: false, value: chunk }); }
      else chunks.push(chunk);
    },
    close() {
      closed = true;
      pending?.({ done: true, value: undefined });
      pending = undefined;
    },
    finishExit() { resolveExit(); },
    async write(bytes: Uint8Array) { session.writes.push(decoder.decode(bytes)); },
    kill() {
      session.kills += 1;
      session.push("shutdown");
      session.close();
      session.finishExit();
    },
  };
  return session;
}

describe("terminal fixture capture lifecycle", () => {
  test("times out a silent live child and waits for exit", async () => {
    const session = fakeSession();
    let exited = false;
    session.exit.then(() => { exited = true; });
    await expect(captureTerminalSession(session, definition, { ...limits, timeoutMs: 20 }))
      .rejects.toThrow("fixture capture timed out after 20ms waiting for ready");
    expect(session.kills).toBe(1);
    expect(exited).toBe(true);
  });

  test("keeps the captured frame and excludes shutdown bytes", async () => {
    const session = fakeSession();
    session.push("ready");
    session.push(" frame");
    const bytes = await captureTerminalSession(session, definition, limits);
    expect(decoder.decode(bytes)).toBe("ready frame");
    expect(session.kills).toBe(1);
    await session.exit;
  });

  test("a rejected input write preserves the original failure and stops the child", async () => {
    const session = fakeSession();
    const error = new Error("input failed");
    session.write = async () => { throw error; };
    session.push("prompt");
    const scripted = { id: "input", steps: [{ waitFor: "prompt", write: "answer" }], finishAfterSteps: true };
    await expect(captureTerminalSession(session, scripted, limits)).rejects.toBe(error);
    expect(session.kills).toBe(1);
  });

  test("the capture deadline also bounds an input write that never settles", async () => {
    const session = fakeSession();
    session.write = () => new Promise<void>(() => {});
    session.push("prompt");
    await expect(captureTerminalSession(session, {
      id: "blocked-input", steps: [{ waitFor: "prompt", write: "answer" }], finishAfterSteps: true,
    }, { ...limits, timeoutMs: 20 })).rejects.toThrow("blocked-input capture timed out");
    expect(session.kills).toBe(1);
  });

  test("reports an early exit before the marker", async () => {
    const session = fakeSession();
    session.push("early output");
    session.close();
    session.finishExit();
    await expect(captureTerminalSession(session, definition, limits)).rejects.toThrow("Output tail: early output");
    expect(session.kills).toBe(0);
  });

  test("termination failure remains bounded and retains the capture error", async () => {
    const session = fakeSession();
    const killError = new Error("termination failed");
    session.kill = () => { session.kills += 1; throw killError; };
    const error = await captureTerminalSession(session, definition, { ...limits, timeoutMs: 20 }).catch((error) => error);
    expect(error).toBeInstanceOf(AggregateError);
    expect(error.cause.message).toContain("capture timed out");
    expect(error.errors).toContain(killError);
    expect(session.kills).toBe(1);
  });

  test("does not report cleanup complete when the exit promise never settles", async () => {
    const session = fakeSession();
    session.push("ready");
    session.kill = () => { session.kills += 1; session.close(); };
    await expect(captureTerminalSession(session, definition, limits)).rejects.toThrow("PTY did not exit within 30ms");
    expect(session.kills).toBe(1);
  });
});
