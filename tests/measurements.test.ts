import { expect, test } from "bun:test";
import measurements from "../playground/fidelity.json";
import examples from "../playground/scenes.json";

test("each recorded comparison identifies one real example, state, size and color mode", () => {
  const paired = new Set<string>();
  for (const row of measurements) {
    const example = examples.find((item) => item.id === row.f);
    expect(example?.states[row.s]).toBeDefined();
    expect(row.diff).toBeGreaterThanOrEqual(0);
    expect(row.diff).toBeLessThanOrEqual(row.values);
    paired.add([row.f, row.s, row.w, row.mode].join("/"));
  }
  expect(paired.size).toBe(measurements.length);
});
