import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import solid from "@solidjs/vite-plugin";
import { build, createServer } from "vite";
import { contracts } from "./contracts.mjs";
import { prepareAssets } from "./preview-assets.mjs";

const dev = process.argv.includes("--dev");
const publicDir = resolve("dist/playground-assets");
const outDir = resolve("dist/preview");
const assets = resolve("preview/public");
const id = "virtual:carapace-contracts";
const pages = { index: "app", screens: "screens/main", canvas: "canvas" };

function config() {
  return {
    configFile: false,
    root: resolve("playground"),
    publicDir,
    plugins: [
      solid({ performanceTracks: false }),
      {
        name: "carapace-contracts",
        resolveId(source) {
          if (source === id) return "\0" + id;
        },
        load(source) {
          if (source !== "\0" + id) return;
          const entries = contracts();
          for (const entry of Object.values(entries)) this.addWatchFile(resolve(entry.file));
          return "export default " + JSON.stringify(entries);
        },
      },
    ],
    resolve: {
      alias: [
        {
          find: "@openclaw/carapace/styles.css",
          replacement: resolve(dev ? "src/styles.css" : "dist/solid/styles.css"),
        },
        { find: "@openclaw/carapace/tokens", replacement: resolve("dist/solid/tokens.json") },
        {
          find: "@openclaw/carapace",
          replacement: resolve(dev ? "src/index.ts" : "dist/solid/index.js"),
        },
      ],
    },
  };
}

async function page(name, entry) {
  const result = await build({
    ...config(),
    publicDir: false,
    logLevel: "warn",
    define: { "process.env.NODE_ENV": '"production"' },
    build: {
      target: "es2023",
      write: false,
      lib: {
        entry: resolve("playground", entry + ".tsx"),
        formats: ["iife"],
        name: "CarapacePreview",
      },
      rolldownOptions: { output: { codeSplitting: false } },
    },
  });
  const files = (Array.isArray(result) ? result[0] : result).output;
  const scripts = files.filter((f) => f.type === "chunk");
  const css = files
    .filter((f) => f.fileName.endsWith(".css"))
    .map((f) => f.source)
    .join("\n");
  if (scripts.length !== 1 || !css) throw new Error("Incomplete Playground page " + name);
  const js = scripts[0].code.replaceAll(/<\/script/gi, "<\\/script");
  const template = await readFile(resolve("playground", name + ".html"), "utf8");
  const tag = `<script type="module" src="./${entry}.tsx"></script>`;
  if (!template.includes(tag)) throw new Error("Missing entry point for " + name);
  const html = template
    .replace("</head>", () => `<style>${css.replaceAll(/<\/style/gi, "<\\/style")}</style></head>`)
    .replace(tag, () => `<script>${js}</script>`);
  await writeFile(resolve(outDir, name + ".html"), html);
}

await rm(publicDir, { recursive: true, force: true });
await prepareAssets(publicDir);
await cp(assets, publicDir, { recursive: true });
if (dev) {
  const server = await createServer({
    ...config(),
    server: { host: "127.0.0.1", port: 4173, fs: { allow: [process.cwd()] } },
  });
  await server.listen();
  server.printUrls();
} else {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  for (const [name, entry] of Object.entries(pages)) await page(name, entry);
  await cp(publicDir, outDir, { recursive: true });
  console.log("Built the Playground, component canvas and screen examples in dist/preview");
}
