import { expect, test } from "bun:test";
import { readFile } from "node:fs/promises";

const rule = (css: string, selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))?.[1]?.trim();
};

test("resolved root light mode shares the opt-in adapter's legacy declarations", async () => {
  const css = await readFile("styles/themes/product.css", "utf8");
  const resolved = rule(css, 'html[data-theme-resolved="light"]');
  expect(resolved).toBeDefined();
  expect(resolved).toBe(rule(css, '[data-theme-family="claw"][data-theme-resolved="light"]'));
  expect(css).toContain('html[data-theme="light"],');
  expect(css).toContain('[data-theme-family="claw"][data-theme-mode="system"]');
  expect(css).not.toMatch(/(?:^|\n)\[data-theme-resolved=/);
});

test("a resolved mode alone never selects the host's base palette", async () => {
  const css = await readFile("styles/themes.css", "utf8");
  expect(css).not.toContain("data-theme-resolved");
  expect(css).toContain('html[data-theme="light"]');
  expect(css).toContain('html[data-theme="dark"]');
});
