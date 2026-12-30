import { readFile } from "node:fs/promises";
import { expect, test } from "bun:test";

test("filters GNU and musl Rolldown bindings by the host libc", async () => {
  const lock = Bun.JSON5.parse(await readFile("bun.lock", "utf8"));
  const bindings = Object.entries(lock.packages).filter(([name]) =>
    /^@rolldown\/binding-linux-.*-(gnu|musl)$/.test(name),
  );

  expect(bindings).toHaveLength(6);
  for (const [name, entry] of bindings) {
    expect(entry[2].cpu, name).toBe(name.split("-").at(-2));
    expect(entry[2].libc).toBe(name.endsWith("-musl") ? "musl" : "glibc");
  }
});
