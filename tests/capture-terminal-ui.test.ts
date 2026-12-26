import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { refreshTerminalFixtures } from "../scripts/capture-terminal-ui.mjs";

async function withPreview(check: (path: string) => Promise<void>) {
  const path = await mkdtemp(join(tmpdir(), "terminal-preview-"));
  try {
    await writeFile(join(path, "terminal-ui-fixtures.js"), "old frames");
    await writeFile(join(path, "manifest.js"), "old manifest");
    await check(path);
  } finally {
    await rm(path, { recursive: true, force: true });
  }
}

const preview = async (path: string) => [
  await readFile(join(path, "terminal-ui-fixtures.js"), "utf8"),
  await readFile(join(path, "manifest.js"), "utf8"),
];

describe("terminal preview regeneration", () => {
  test("waits for fixture teardown before replacing both staged files", async () => {
    await withPreview(async (path) => {
      let stage = "";
      await refreshTerminalFixtures(path, async (dir: string) => {
        stage = dir;
        await writeFile(join(dir, "terminal-ui-fixtures.js"), "frames");
        await writeFile(join(dir, "manifest.js"), "manifest");
        expect(await preview(path)).toEqual(["old frames", "old manifest"]);
        return 0;
      });
      expect(await preview(path)).toEqual(["frames", "manifest"]);
      expect(existsSync(stage)).toBe(false);
    });
  });

  test("a nonzero runner exit after both writes preserves the previous preview", async () => {
    await withPreview(async (path) => {
      let stage = "";
      await expect(refreshTerminalFixtures(path, async (dir: string) => {
        stage = dir;
        await writeFile(join(dir, "terminal-ui-fixtures.js"), "frames");
        await writeFile(join(dir, "manifest.js"), "manifest");
        return 1;
      })).rejects.toThrow("Terminal capture suite failed");
      expect(await preview(path)).toEqual(["old frames", "old manifest"]);
      expect(existsSync(stage)).toBe(false);
    });
  });

  test("missing manifest leaves the previous frames intact", async () => {
    await withPreview(async (path) => {
      await expect(refreshTerminalFixtures(path, async (dir: string) => {
        await writeFile(join(dir, "terminal-ui-fixtures.js"), "frames");
      })).rejects.toThrow("manifest.js");
      expect(await preview(path)).toEqual(["old frames", "old manifest"]);
    });
  });

  test("propagates a rejected fixture run and removes its temporary directory", async () => {
    await withPreview(async (path) => {
      let stage = "";
      const failure = new Error("fixture failed");
      await expect(refreshTerminalFixtures(path, async (dir: string) => {
        stage = dir;
        throw failure;
      })).rejects.toBe(failure);
      expect(await preview(path)).toEqual(["old frames", "old manifest"]);
      expect(existsSync(stage)).toBe(false);
    });
  });
});
