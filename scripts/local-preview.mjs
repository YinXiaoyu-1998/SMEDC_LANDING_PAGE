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
    .replace(/((?:href|src)=")\/(?!\/)/g, "$1" + root);
  await writeFile(resolve(preview, file), html);
}
console.log(resolve(preview, "index.html"));
