import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";

const outputDirectory = resolve(process.cwd(), "dist/marketing");
const faviconPattern = /<link\b[^>]*\brel\s*=\s*["'](?:shortcut\s+)?icon["'][^>]*>/i;

async function htmlFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await htmlFiles(path)));
    else if (entry.isFile() && entry.name.endsWith(".html")) files.push(path);
  }
  return files;
}

// Browsers may keep a separate tab-icon cache even when the HTML is revalidated.
const favicon = resolve(outputDirectory, "assets/favicon.png");
const iconRevision = createHash("sha256")
  .update(await readFile(favicon))
  .digest("hex")
  .slice(0, 16);

for (const file of await htmlFiles(outputDirectory)) {
  const html = await readFile(file, "utf8");
  if (!/<head\b[^>]*>/i.test(html)) continue;
  const updated = faviconPattern.test(html)
    ? html.replace(faviconPattern, (tag) =>
        tag.replace(
          /assets\/favicon\.png(?:\?v=[a-f0-9]+)?(?=["'])/,
          `assets/favicon.png?v=${iconRevision}`
        )
      )
    : html.replace(/<head\b[^>]*>/i, (head) => {
        const href = relative(dirname(file), favicon).split(sep).join("/");
        return `${head}\n    <link rel="icon" type="image/png" sizes="32x32" href="${href}?v=${iconRevision}">`;
      });
  await writeFile(file, updated);
}

const index = await readFile(resolve(outputDirectory, "index.html"));
const revision = createHash("sha256").update(index).digest("hex").slice(0, 16);
await writeFile(resolve(outputDirectory, "version.json"), JSON.stringify({ revision }) + "\n");
