import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

const json = async (file) => JSON.parse(await readFile(new URL(file, import.meta.url), "utf8"));
const { sha } = await json("../playground/baseline.json");
const assets = await json("./preview-assets.json");

async function download(file) {
  if (process.env.OPENCLAW_SOURCE_DIR) return readFile(join(process.env.OPENCLAW_SOURCE_DIR, file));
  const url = `https://raw.githubusercontent.com/openclaw/openclaw/${sha}/${file}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${response.status} fetching ${file} at ${sha}`);
  return Buffer.from(await response.arrayBuffer());
}

function target(file) {
  if (file.startsWith("extensions/")) return file.split("/")[1] + ".png";
  if (file === "scripts/control-ui-mock-attachments.ts") return "sample-image.png";
  return basename(file);
}

async function writeAsset(dir, file) {
  const data = await download(file);
  if (createHash("sha256").update(data).digest("hex") !== assets[file]) {
    throw new Error(`Unexpected contents for ${file} at ${sha}`);
  }
  if (file === "scripts/control-ui-mock-attachments.ts") {
    const image = /"sample-image\.png": \{\s*body: Buffer\.from\(\s*"([a-zA-Z0-9+/=]+)"/.exec(
      data.toString("utf8"),
    );
    if (!image) throw new Error("Missing sample attachment");
    await writeFile(join(dir, target(file)), Buffer.from(image[1], "base64"));
    return;
  }
  await writeFile(join(dir, target(file)), data);
}

export async function prepareAssets(publicDir) {
  const dir = join(publicDir, "webui");
  await mkdir(dir, { recursive: true });
  const files = Object.keys(assets);
  if (new Set(files.map(target)).size !== files.length) throw new Error("Duplicate preview asset");
  for (let i = 0; i < files.length; i += 6) {
    await Promise.all(files.slice(i, i + 6).map((file) => writeAsset(dir, file)));
  }
  const styles = files.filter((f) => f.endsWith(".css")).map(target);
  const imports = styles.map((name) => `@import "./${name}";`);
  await writeFile(join(dir, "fonts.css"), imports.join("\n") + "\n");

  const embedded = [];
  for (const name of styles) {
    let css = await readFile(join(dir, name), "utf8");
    for (const [url, file] of css.matchAll(/url\("([\w-]+\.woff2)"\)/g)) {
      const data = await readFile(join(dir, file), "base64");
      css = css.replaceAll(url, `url("data:font/woff2;base64,${data}")`);
    }
    embedded.push(css);
  }
  await writeFile(join(dir, "embedded-fonts.css"), embedded.join("\n"));
}
