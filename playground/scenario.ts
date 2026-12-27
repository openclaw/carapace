import { palettes, type Palette, type Mode } from "@openclaw/carapace";
import examples from "./scenes.json";
export type Scenario = {
  id: number;
  state: number;
  palette: Palette;
  mode: Mode;
  long: boolean;
  motion: boolean;
  width: number;
};
export const themeNames = Object.keys(palettes).filter((x): x is Palette =>
  Object.hasOwn(palettes, x),
);
export function readScenario(query: string): Scenario {
  const p = new URLSearchParams(query.replace(/^[#?]/, ""));
  const id = Number(p.get("f")) || 9;
  const sample = examples.find((s) => s.id === id) ?? examples[8];
  if (!sample) throw new Error("Missing default example");
  const state = Number(p.get("state"));
  return {
    id: sample.id,
    state: sample.states[state] ? state : 0,
    palette: themeNames.find((n) => n === p.get("theme")) ?? "claw",
    mode: p.get("mode") === "dark" ? "dark" : "light",
    long: p.get("text") === "long",
    motion: p.get("motion") !== "reduce",
    width: [320, 375, 390, 400, 430, 768, 820, 1280].find((n) => n === Number(p.get("w"))) ?? 0,
  };
}
export function writeScenario(s: Scenario) {
  const p = new URLSearchParams({
    f: String(s.id),
    state: String(s.state),
    theme: s.palette,
    mode: s.mode,
  });
  if (s.long) p.set("text", "long");
  if (!s.motion) p.set("motion", "reduce");
  if (s.width) p.set("w", String(s.width));
  return p.toString();
}
