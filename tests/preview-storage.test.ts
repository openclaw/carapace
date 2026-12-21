import { expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { readPreference, writePreference } from "../preview/shell-state.js";

const blocked = {
  get localStorage(): never {
    throw new DOMException("Storage denied", "SecurityError");
  },
};

test("the initial theme script tolerates blocked storage and applies a saved theme", async () => {
  const html = await readFile("preview/index.html", "utf8");
  let script = "";
  new HTMLRewriter().on("script:not([src])", {
    text(chunk) {
      script += chunk.text;
    },
  }).transform(html);
  if (!script) throw new Error("Missing initial theme script");
  const document = { documentElement: { dataset: { theme: "dark" } } };
  runInNewContext(script, Object.create(blocked, { document: { value: document } }));
  expect(document.documentElement.dataset.theme).toBe("dark");
  runInNewContext(script, { document, localStorage: { getItem: () => "light" } });
  expect(document.documentElement.dataset.theme).toBe("light");
});

test("the shell can read and save preferences when storage is available", () => {
  const values = new Map<string, string>();
  const view = {
    localStorage: {
      getItem: (key: string) => values.get(key),
      setItem: (key: string, value: string) => values.set(key, value),
    },
  };
  writePreference(view, "mode", "system");
  expect(readPreference(view, "mode")).toBe("system");
});

test("denied access and exhausted quota do not interrupt the shell", () => {
  const full = {
    localStorage: {
      setItem() {
        throw new DOMException("Full", "QuotaExceededError");
      },
    },
  };
  expect(readPreference(blocked, "mode")).toBeNull();
  expect(() => writePreference(blocked, "mode", "system")).not.toThrow();
  expect(() => writePreference(full, "mode", "system")).not.toThrow();
});
