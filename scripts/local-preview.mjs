// The published build keeps external modules and root-relative paths. A separate
// preview can be opened from disk where browsers block file: module imports.
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const site = resolve("dist/marketing");
const preview = resolve("dist/local");
await mkdir(resolve(preview, "guides"), { recursive: true });
for (const entry of ["assets", "samples", "_astro", "llms.txt"]) {
  await cp(resolve(site, entry), resolve(preview, entry), { recursive: true });
}
// A sandboxed file: frame cannot read sibling files. Only the disk preview
// embeds the report assets. Published pages keep their external files and CSP.
const report = resolve(preview, "samples/weekly-report.html");
const css = await readFile(resolve(preview, "samples/weekly-report.css"), "utf8");
const js = await readFile(resolve(preview, "samples/weekly-report.js"), "utf8");
const mark = await readFile(resolve(preview, "assets/logo.png"), "base64");
const icon = await readFile(resolve(preview, "assets/favicon.png"), "base64");
const standalone = (await readFile(report, "utf8"))
  .replace(/\.\.\/assets\/favicon\.png\?v=[a-f0-9]+/, "data:image/png;base64," + icon)
  .replaceAll("../assets/logo.png", "data:image/png;base64," + mark)
  .replace('<link rel="stylesheet" href="weekly-report.css">', () => `<style>${css}</style>`)
  .replace('<script defer src="weekly-report.js"></script>', "")
  .replace("</body>", () => `<script>${js}</script></body>`);
await writeFile(report, standalone);
for (const [file, root] of [
  ["index.html", "./"],
  ["guides/automation-user-guide.html", "../"]
]) {
  let html = await readFile(resolve(site, file), "utf8");
  for (const [tag, path] of html.matchAll(/<script type="module" src="\/(.*?)"><\/script>/g)) {
    const script = await readFile(resolve(site, path), "utf8");
    html = html.replace(
      tag,
      () => '<script type="module">' + script.replaceAll("</script", "<\\/script") + "</script>"
    );
  }
  html = html
    .replaceAll('href="/#', 'href="/index.html#')
    .replace(/((?:href|src|srcset)=")\/(?!\/)/g, "$1" + root);
  await writeFile(resolve(preview, file), html);
}
console.log(resolve(preview, "index.html"));
