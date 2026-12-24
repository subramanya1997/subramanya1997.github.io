// Run after the production build. Track compressed document size separately
// from linked assets, which are cached across full-page navigations.
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { imageSize } from "image-size";
import site from "../../site.config.mjs";

const read = path => readFileSync(path, "utf8");
const bundles = JSON.parse(read("lib/generated/bundles.json"));
for (const bundle of ["site", "article", "handbook", "mermaid", "loop", "stats", "search"]) {
  assert.ok(statSync("public" + bundles[bundle]).size > 0, bundle);
}

for (const page of ["index", "blog", "work", "publications"]) {
  const html = read(".next/server/app/" + page + ".html");
  const bytes = gzipSync(html).length;
  console.log(page, bytes, "bytes of gzipped HTML");
  if (page === "index") assert.ok(bytes < 20000, "Homepage HTML exceeded 20 KB compressed");
  const card = page === "index" ? "default" : page;
  const path = "/assets/images/og/" + card + ".png";
  const url = site.url + path + "?v=" + site.social_image_version;
  for (const property of ["og:image", "twitter:image"]) {
    assert.ok(html.includes(`"${property}" content="${url}"`), page + " " + property);
  }
  const { width, height } = imageSize(readFileSync("public" + path));
  assert.deepEqual([width, height], [1200, 630], card);
}

const images = JSON.parse(read("lib/generated/images.json"));
assert.ok(Object.keys(images).length, "Expected responsive images");
for (const [src, candidates] of Object.entries(images)) {
  const original = statSync("public" + src);
  let last = 0;
  for (const candidate of candidates.split(", ")) {
    const [url, descriptor] = candidate.split(" ");
    const file = readFileSync("public" + decodeURI(url));
    const { width } = imageSize(file);
    assert.equal(descriptor, width + "w", candidate);
    assert.ok(width > last && file.length <= original.size, candidate);
    last = width;
  }
}
