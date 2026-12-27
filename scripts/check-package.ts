import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";

type PackageJson = {
  exports?: Record<string, string | { types: string; default: string }>;
  files?: string[];
  homepage?: string;
  name?: string;
  private?: boolean;
  repository?: {
    url?: string;
  };
  version?: string;
};

const packageJson = JSON.parse(await readFile("package.json", "utf8")) as PackageJson;

if (packageJson.name !== "@openclaw/carapace") {
  throw new Error("Unexpected package name");
}
if (packageJson.repository?.url !== "https://github.com/openclaw/carapace.git") {
  throw new Error("Unexpected package repository");
}
if (packageJson.homepage !== "https://carapace.design/") {
  throw new Error("Unexpected package homepage");
}
if (!packageJson.version) {
  throw new Error("Missing package version");
}
if (packageJson.private !== true) {
  throw new Error("The Git-only package must remain private to prevent accidental npm publishing");
}

const entryFiles = new Set<string>();
for (const [specifier, target] of Object.entries(packageJson.exports ?? {})) {
  const entries = typeof target === "string" ? [target] : [target.types, target.default];
  for (const entry of entries) {
    if (!entry || !existsSync(entry)) {
      throw new Error(`Package export ${specifier} points to missing file ${entry}`);
    }
    entryFiles.add(entry.replace(/^\.\//, ""));
  }
}

const result = Bun.spawnSync(["bun", "pm", "pack", "--dry-run"], {
  cwd: process.cwd(),
  stderr: "pipe",
  stdout: "pipe",
});

if (result.exitCode !== 0) {
  throw new Error(new TextDecoder().decode(result.stderr));
}

const output = new TextDecoder().decode(result.stdout);
const packed = new Set(
  output.split(/\r?\n/).flatMap((line) => {
    const path = /^packed\s+\S+\s+(.+)$/.exec(line.trim())?.[1];
    return path ? [path] : [];
  }),
);
for (const required of [
  ...entryFiles,
  "styles/styles.css",
  "styles/tokens.css",
  "styles/themes.css",
  "styles/themes/product.css",
  "styles/typography.css",
  "styles/base.css",
  "styles/components.css",
  "styles/candidate/controls.css",
  "styles/candidate/feedback.css",
  "styles/candidate/data.css",
  "styles/candidate/application.css",
  "styles/candidate/agent.css",
  "styles/candidate/embed.css",
  "styles/tailwind.css",
  "styles/compat/clawhub.css",
  "js/charts.js",
]) {
  if (!packed.has(required)) {
    throw new Error(`Packed package is missing ${required}`);
  }
}

if (output.includes("preview/lab.css")) {
  throw new Error("Packed package must not include preview-only Lab CSS");
}

if (output.includes("brand-kit/")) {
  throw new Error("Packed package must not include the reference-only brand kit");
}

console.log(`Package exports and packed contents are valid for ${packageJson.version}`);
