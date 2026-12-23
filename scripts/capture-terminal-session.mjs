const encoder = new TextEncoder();

function stripTerminalControls(value) {
  return value
    .replace(/\x1B\][^\x07]*(?:\x07|\x1B\\)/g, "")
    .replace(/\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])/g, "")
    .replace(/\r/g, "");
}

function combineChunks(chunks) {
  const bytes = new Uint8Array(chunks.reduce((total, chunk) => total + chunk.byteLength, 0));
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export async function captureTerminalSession(session, definition, {
  timeoutMs = 30_000,
  cleanupTimeoutMs = 5_000,
  paintWindowMs = 200,
  stopDelayMs = 350,
} = {}) {
  const chunks = [];
  const decoder = new TextDecoder();
  const steps = definition.steps ?? [];
  let observed = "";
  let stepIndex = 0;
  let completed = false;
  let collectUntil = Infinity;
  let killTimer;
  let deadlineTimer;
  let stopRequested = false;
  let exited = false;
  let failure;
  let result;
  const exit = Promise.resolve(session.exit).finally(() => { exited = true; });
  // A child may fail before capture reaches cleanup. Keep that rejection owned.
  void exit.catch(() => {});
  let rejectStop;
  const stopFailure = new Promise((_, reject) => { rejectStop = reject; });
  const stop = () => {
    if (stopRequested || exited) return;
    stopRequested = true;
    session.kill();
  };
  const finish = () => {
    if (completed) return;
    completed = true;
    collectUntil = Date.now() + paintWindowMs;
    killTimer = setTimeout(() => {
      try { stop(); } catch (error) { rejectStop(error); }
    }, stopDelayMs);
  };
  const capture = async () => {
    for await (const chunk of session.output) {
      // Preserve the completed frame; discard subsequent shutdown painting.
      if (Date.now() > collectUntil) continue;
      chunks.push(chunk);
      observed += decoder.decode(chunk, { stream: true });
      const plain = stripTerminalControls(observed);
      const step = steps[stepIndex];
      if (step && plain.includes(step.waitFor)) {
        await session.write(encoder.encode(step.write));
        stepIndex += 1;
        if (stepIndex === steps.length && definition.finishAfterSteps) finish();
      }
      if (stepIndex === steps.length && definition.stopAfter && plain.includes(definition.stopAfter)) finish();
    }
    if (!completed) {
      throw new Error(`${definition.id} did not reach its capture point. Output tail: ${stripTerminalControls(observed).slice(-1200)}`);
    }
    return combineChunks(chunks);
  };
  const deadline = new Promise((_, reject) => {
    deadlineTimer = setTimeout(() => {
      const waitingFor = steps[stepIndex]?.waitFor ?? definition.stopAfter ?? "capture point";
      reject(new Error(`${definition.id} capture timed out after ${timeoutMs}ms waiting for ${waitingFor}. Output tail: ${stripTerminalControls(observed).slice(-1200)}`));
    }, timeoutMs);
  });

  try {
    result = await Promise.race([capture(), deadline, stopFailure]);
  } catch (error) {
    failure = error;
  } finally {
    clearTimeout(deadlineTimer);
    clearTimeout(killTimer);
  }

  let cleanupFailure;
  try { stop(); } catch (error) { cleanupFailure = error; }
  let cleanupTimer;
  try {
    await Promise.race([
      exit,
      new Promise((_, reject) => {
        cleanupTimer = setTimeout(() => reject(new Error(`${definition.id} PTY did not exit within ${cleanupTimeoutMs}ms after capture`)), cleanupTimeoutMs);
      }),
    ]);
  } catch (error) {
    cleanupFailure ??= error;
  } finally {
    clearTimeout(cleanupTimer);
  }
  if (failure && cleanupFailure) throw new AggregateError([failure, cleanupFailure], failure.message, { cause: failure });
  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
  return result;
}
