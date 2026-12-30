import { fileURLToPath } from "node:url";
import { build } from "vite";
import solid from "@solidjs/vite-plugin";

const root = fileURLToPath(new URL("../", import.meta.url));
await build({
  root,
  configFile: false,
  plugins: [solid({ performanceTracks: false })],
  publicDir: false,
  build: {
    target: "es2023",
    sourcemap: true,
    outDir: "dist/settings-row",
    lib: { entry: "src/settings-row.ts", formats: ["es"], fileName: () => "index.js" },
    rolldownOptions: { external: /^(?:solid-js|@solidjs\/web|@solidjs\/signals)(?:\/|$)/ },
  },
});
