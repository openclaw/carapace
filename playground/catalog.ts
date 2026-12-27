import type { IconName } from "@openclaw/carapace";
import inventory from "./inventory.json";
import definitions from "./scenes.json";
import { iconData } from "../src/components/icon-data.ts";
function checkIcon(value: string): value is IconName {
  return Object.hasOwn(iconData, value);
}

type RecordInfo = (typeof inventory)[number];
export type Example = RecordInfo & {
  total: number;
  uses: number;
  direct: number;
  icon: IconName;
  api: string;
  subtitle: string;
  states: string[];
  category: string;
  label: string;
};
const groups: [number, string][] = [
  [1, "Fundamentos"],
  [9, "Formulários"],
  [16, "Feedback"],
  [19, "Sobreposições"],
  [22, "Navegação e dados"],
  [28, "Conversas"],
  [36, "Produto"],
  [46, "Fronteiras"],
];
export const examples: Example[] = definitions.map((item, i) => {
  const family = inventory[i];
  if (!family || !checkIcon(item.icon) || item.id !== i + 1 || item.id !== family.id)
    throw Error("Invalid example: " + item.label);
  return {
    ...family,
    total: family.related.length,
    uses: family.related.reduce((sum, row) => sum + row.calls, 0),
    direct: family.related.reduce((sum, row) => sum + (row.extracted ? row.calls : 0), 0),
    ...item,
    icon: item.icon,
    category: groups.filter(([n]) => n <= i + 1).at(-1)![1],
  };
});
export const sections = groups.map(([, name]) => ({
  name,
  items: examples.filter((e) => e.category === name),
}));
export const matching = (text: string, q: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .includes(
      q
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .trim(),
    );
export const format = (n: number) => new Intl.NumberFormat("pt-BR").format(n);
