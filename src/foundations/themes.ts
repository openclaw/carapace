import { hexToOklch, prepareParticipantPalette } from "../lib/chat/participant-colors.ts";
import { resolveThemeColor } from "../lib/theme-color.ts";
import { applyAccent } from "./accent.ts";
export const palettes = {
  claw: "Claw",
  knot: "Knot",
  dash: "Dash",
  absolutely: "Absolutely",
  tide: "Tide",
  beacon: "Beacon",
  phosphor: "Phosphor",
  crt: "CRT",
  manuscript: "Manuscript",
  rose: "Rosé",
  miami: "Miami",
};
export type Palette = keyof typeof palettes;
export type Mode = "dark" | "light";
export function themeId(theme: Palette, mode: Mode) {
  if (theme === "claw") return mode;
  const family = theme === "knot" ? "openknot" : theme;
  return mode === "light" ? `${family}-light` : family;
}
export function applyTheme(root: HTMLElement, theme: Palette, mode: Mode) {
  root.dataset.themeMode = mode;
  root.dataset.themeResolved = mode;
  root.dataset.themeId = theme;
  root.dataset.theme = themeId(theme, mode);
  root.style.colorScheme = mode;
  applyAccent(root);
  const styles = getComputedStyle(root);
  const bg = resolveThemeColor(styles, "--bg-content");
  const accent = resolveThemeColor(styles, "--accent");
  if (/^#[\da-f]{6}$/iu.test(bg) && /^#[\da-f]{6}$/iu.test(accent)) {
    const viewerTone =
      mode === "dark" && ["dark", "beacon", "rose", "miami"].includes(root.dataset.theme ?? "")
        ? { l: 0.34, c: 0.07 }
        : undefined;
    const colors = prepareParticipantPalette({
      mode,
      background: hexToOklch(bg),
      accent: hexToOklch(accent),
      viewerTone,
    });
    for (const pair of colors.style(null).split(";")) {
      const [key, value] = pair.split(":");
      if (key && value) root.style.setProperty(key.trim(), value.trim());
    }
  }
}
