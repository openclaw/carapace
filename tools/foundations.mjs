import { readFileSync } from "node:fs";
import postcss from "postcss";

const directory = new URL("../src/foundations/", import.meta.url);
const read = (path) => readFileSync(new URL(path, directory), "utf8");

export function foundations() {
  const styles = [];
  const catalog = new Map();
  const entry = postcss.parse(read("index.css"), { from: "index.css" });
  for (const rule of entry.nodes) {
    const path = rule.name === "import" && /^"\.\/([^"]+\.css)"$/.exec(rule.params)?.[1];
    if (!path) throw new Error("Expected a local CSS import in foundations/index.css");
    const css = read(path);
    styles.push(css);
    postcss.parse(css, { from: path }).walkDecls(/^--/, (declaration) => {
      const selector = declaration.parent.selector;
      if (!selector?.includes(":root")) return;

      const conditions = [];
      for (let p = declaration.parent; p; p = p.parent) {
        if (p.type === "atrule") conditions.unshift("@" + p.name + " " + p.params);
      }
      const name = declaration.prop;
      if (!catalog.has(name)) catalog.set(name, { name, values: [] });
      catalog.get(name).values.push({
        value: declaration.value,
        source: path + ":" + declaration.source.start.line,
        selector,
        conditions,
      });
    });
  }
  return { css: styles.join("\n"), tokens: [...catalog.values()] };
}
