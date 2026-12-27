import { expect, test } from "bun:test";
import { palettes, themeId, type Palette } from "../src/foundations/themes.ts";
import { foundations } from "../tools/foundations.mjs";

test("every theme a host can select has a dark and a light definition in the token catalog", () => {
  const { tokens } = foundations();
  const selectors = new Set(tokens.flatMap((t) => t.values.map((value) => value.selector)));
  for (const name of Object.keys(palettes) as Palette[]) {
    for (const mode of ["light", "dark"] as const) {
      expect(selectors.has(`:root[data-theme="${themeId(name, mode)}"]`)).toBe(true);
    }
  }
});
