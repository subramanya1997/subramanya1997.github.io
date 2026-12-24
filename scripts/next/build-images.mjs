// Generate static image candidates for both the Vercel and export builds.
// Keep the original URL in src so zoom, feeds and existing links retain the
// full-resolution file. Only make variants for referenced local rasters.
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { posts } from "../../lib/content-source.mjs";
import { HANDBOOK_BASE, handbookPages, prepareHandbookMarkdown } from "../../lib/handbook-source.mjs";

const sources = [
  ...posts().map(({ content }) => content),
  ...handbookPages().map(page => prepareHandbookMarkdown(page).body),
].join("\n");
const images = {};
const cache = ".next/cache/responsive";
const webp = { quality: 86, smartSubsample: true };
await mkdir(cache, { recursive: true });
await mkdir("public/built", { recursive: true });
await mkdir("lib/generated", { recursive: true });

async function candidates(src) {
  const file = "public" + src;
  const { size } = await stat(file);
  if (size < 24000) return;
  const input = await readFile(file);
  const original = sharp(input);
  const { width, pages } = await original.metadata();
  if (!width || width <= 480 || pages > 1) return;

  // The second CI build and repeat builds can reuse native encoder output.
  // The public URL still hashes the finished bytes, independently of the cache.
  const key = createHash("sha256").update(input).update(JSON.stringify([webp, sharp.versions])).digest("hex");
  const variants = [];
  const largest = Math.min(width, 1600);
  for (const w of new Set([480, 800, largest])) {
    if (w > largest || (w !== largest && w > largest * 0.9)) continue;
    const cached = cache + "/" + key + "-" + w + ".webp";
    let data;
    try {
      data = await readFile(cached);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      data = await original.clone().resize(w).webp(webp).toBuffer();
      await writeFile(cached, data);
    }
    if (data.length >= size * 0.9) {
      if (variants.length) variants.push(encodeURI(src) + " " + width + "w");
      break;
    }
    const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
    const url = "/built/" + hash + ".webp";
    await writeFile("public" + url, data);
    variants.push(url + " " + w + "w");
  }
  if (variants.length) images[src] = variants.join(", ");
}

for (const dir of ["/assets/images/", HANDBOOK_BASE + "assets/"]) {
  const queue = (await readdir("public" + dir, { recursive: true }))
    .filter(file => /\.(png|jpe?g|webp)$/i.test(file))
    .map(file => dir + file)
    .filter(src => sources.includes(src) || sources.includes(encodeURI(src)));
  // Bound native encoder concurrency on small CI runners.
  while (queue.length) await Promise.all(queue.splice(0, 4).map(candidates));
}
await writeFile("lib/generated/images.json", JSON.stringify(images, Object.keys(images).sort()));
console.log("Responsive images:", Object.keys(images).length);
