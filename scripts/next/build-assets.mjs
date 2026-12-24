// Bundle the plain browser scripts separately from React. These bind to the
// server-rendered DOM on page load and must run before DOMContentLoaded.
import { mkdir, writeFile } from "node:fs/promises";
import { basename } from "node:path";

const entries = {
  site: "components/site/site.client.js",
  article: "components/post/assets/article.client.js",
  handbook: "components/post/assets/handbook.client.js",
  mermaid: "components/post/assets/mermaid.client.js",
  stats: "assets/js/pages/stats.js",
  loop: "assets/js/pages/loop-marketplace.js",
  search: "app/search/search.client.js",
};
const { outputs } = await Bun.build({
  entrypoints: Object.values(entries),
  outdir: "public/built",
  naming: "[name]-[hash].[ext]",
  minify: true,
  format: "iife",
  target: "browser",
});
const bundles = {};
for (const [key, entry] of Object.entries(entries)) {
  const prefix = basename(entry, ".js") + "-";
  const bundle = outputs.find(({ path }) => basename(path).startsWith(prefix));
  if (!bundle) throw new Error("Missing browser bundle for " + entry);
  bundles[key] = "/built/" + basename(bundle.path);
}
await mkdir("lib/generated", { recursive: true });
await writeFile("lib/generated/bundles.json", JSON.stringify(bundles));
