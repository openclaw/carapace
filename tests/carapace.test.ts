import { expect, test } from "bun:test";
import { readFile, readdir } from "node:fs/promises";

test("binary assets stay in approved preview and reference directories", async () => {
  const forbiddenExtensions = /\.(otf|ttf|woff2?|png|jpe?g|gif|webp|avif)$/i;
  const files = await readdir(".", { recursive: true });
  const artwork = "playground/public/carapace-og.png";
  const rights = await readFile("playground/RIGHTS.md", "utf8");
  expect(rights).toContain(artwork);
  expect(files).toContain(artwork);
  expect(
    files.filter(
      (path) =>
        !path.startsWith(".git/") &&
        !path.startsWith("node_modules/") &&
        !path.startsWith("dist/") &&
        !(path.startsWith("brand-kit/") && path.endsWith(".png")) &&
        path !== artwork &&
        forbiddenExtensions.test(path),
    ),
  ).toEqual([]);
});
