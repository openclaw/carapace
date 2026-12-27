import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import solid from "@solidjs/vite-plugin";
import ts from "typescript";
import { build } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const index = ts.createSourceFile(
  "index.ts",
  readFileSync(new URL("../src/index.ts", import.meta.url), "utf8"),
  ts.ScriptTarget.Latest,
);
const entry = { index: "tools/library.mjs" };
for (const line of index.statements) {
  if (!ts.isExportDeclaration(line) || line.isTypeOnly || !line.moduleSpecifier) continue;
  const file = line.moduleSpecifier.text.slice(2);
  entry[file.replace(/\.tsx?$/, "")] = "src/" + file;
}

await build({
  root,
  configFile: false,
  publicDir: false,
  plugins: [solid({ performanceTracks: false })],
  build: {
    target: "es2023",
    outDir: "dist/solid",
    reportCompressedSize: false,
    cssCodeSplit: false,
    lib: { entry, formats: ["es"], fileName: (_, name) => name + ".js", cssFileName: "styles" },
    rolldownOptions: {
      external: /^(?:solid-js|@solidjs\/(?:web|signals)|@zag-js\/[^/]+|@tanstack\/virtual-core)(?:\/|$)/,
      output: { chunkFileNames: "chunks/[name]-[hash].js" },
    },
  },
});
