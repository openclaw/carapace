import { expect, test } from "bun:test";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import ownership from "../contracts/consumer-owned.json";

function collisions(css: string) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const found = new Set<string>();
  for (const [, name] of source.matchAll(/\.(oc-[\w-]+)/g)) {
    if (ownership.exactClasses.includes(name!) || ownership.classFamilies.some(
      (family) => name === family || name!.startsWith(`${family}-`) || name!.startsWith(`${family}_`),
    )) found.add(name!);
  }
  for (const [, name] of source.matchAll(/@(?:-webkit-)?keyframes\s+([\w-]+)/g)) {
    if (ownership.keyframes.includes(name!)) found.add(name!);
  }
  for (const [, name] of source.matchAll(/(--[\w-]+)\s*:/g)) {
    if (new RegExp(ownership.customPropertyPattern).test(name!)) found.add(name!);
  }
  return [...found].sort();
}

async function stylesIn(directory: string): Promise<string[]> {
  const paths: string[] = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) paths.push(...await stylesIn(path));
    else if (entry.name.endsWith(".css")) paths.push(path);
  }
  return paths;
}

test("distributed CSS leaves unproven component families to consumers", async () => {
  for (const path of await stylesIn("styles")) {
    expect(collisions(await readFile(path, "utf8")), path).toEqual([]);
  }
});

test("ownership guard rejects class anatomy, animation, and layout-token collisions", () => {
  expect(collisions(`
    .oc-dialog__header, .oc-tabs-trigger, .oc-menu, .oc-sensitive-input > input {}
    @keyframes oc-sheet-in { from { opacity: 0; } }
    :root { --oc-terminal-reserve-right: 2rem; }
  `)).toEqual([
    "--oc-terminal-reserve-right", "oc-dialog__header", "oc-menu",
    "oc-sensitive-input", "oc-sheet-in", "oc-tabs-trigger",
  ]);
  expect(collisions(".oc-menu-panel {} /* .oc-dialog {} */")).toEqual([]);
});
