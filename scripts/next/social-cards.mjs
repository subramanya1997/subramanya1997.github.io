// Optional design tool. Run with Bun and gstack browse installed (BROWSE_BIN
// can override its path). Production serves the checked-in PNGs directly.
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import site from "../../site.config.mjs";

const cards = [
  ["default", site.title, "Independent researcher", "lake"],
  ["blog", "Blog", "Essays on AI&nbsp;agents and security", "sf"],
  ["work", "Work", "Experience and education", "blr"],
  ["publications", "Publications", "Papers, talks, and books", "mys"],
];
const browse = (...args) => execFileSync(
  process.env.BROWSE_BIN || join(homedir(), ".codex/skills/gstack/browse/dist/browse"), args,
);
const font = async name => (await readFile("app/fonts/" + name + "-latin.woff2")).toString("base64");
const temp = await mkdtemp(join(process.cwd(), ".cards-"));
const entry = join(temp, "art.js");
await writeFile(entry, `import { createLandscape } from "${process.cwd()}/components/landscape/scenes.ts";
  const art = document.querySelector("canvas");
  createLandscape(art, art.dataset.scene)(1.25);`);
const { outputs } = await Bun.build({ entrypoints: [entry], target: "browser", format: "iife" });
const script = await outputs[0].text();
const styles = `
  @font-face { font-family: Inter; src: url(data:font/woff2;base64,${await font("inter")}); font-weight: 100 900; }
  @font-face { font-family: Newsreader; src: url(data:font/woff2;base64,${await font("newsreader")}); font-weight: 500; }
  body { --paper: #fcfbf7; --sunset: #ed541e; background: var(--paper); color: #202523;
    margin: 0; font: 450 36px Inter; letter-spacing: -1px; }
  main { position: relative; width: 1200px; height: 630px; overflow: hidden; }
  header { display: flex; align-items: center; gap: 14px; font: 620 32px Inter; }
  section { position: relative; margin: 58px 68px; width: 700px; }
  h1 { margin: 76px 0 8px -4px; font: 500 106px/1 Newsreader; letter-spacing: -5px; }
  span { color: var(--sunset); }
  canvas { position: absolute; bottom: -36px; right: -76px; width: 1110px;
    mask-image: linear-gradient(125deg, transparent 29%, #000 53%); }
  canvas[data-scene="lake"] {
    right: -145px; width: 1040px;
    mask-image: linear-gradient(130deg, transparent 34%, #000 52%);
  }
  canvas[data-scene="sf"] { right: -150px; }
  canvas[data-scene="mys"] { right: -120px; }
  h1 { text-shadow: 0 0 12px var(--paper), 0 0 26px var(--paper); }
  p { margin: 0; max-width: 450px; line-height: 1.28; text-wrap: balance; }

`;
try {
  browse("viewport", "1200x630", "--scale", "1");
  for (const [key, title, subtitle, scene] of cards) {
    const page = join(temp, "card.html");
    const png = join(temp, "card.png");
    await writeFile(page, `<!doctype html><meta charset="utf-8"><style>${styles}</style>
      <main>
        <canvas width="${scene === "lake" ? 1200 : 1600}" height="720" data-scene="${scene}"></canvas>
        <section>
          <header>
            <svg width="54" height="46" viewBox="0 0 38 32">
              <path fill="var(--sunset)" d="M20 2h8v2h4v4h2v8h-2v4H18V8h-2V6h2V4h2z"/>
              <path fill="currentColor" stroke="var(--paper)" stroke-width="2" d="M0 29v-5h4v-4h4v-4h4v-4h4V8h4v4h4v4h4v4h4v4h4v5z"/>
              <path fill="var(--paper)" d="M16 14h4v4h4v4h-4v-2h-4v2h-4v-4h4z"/>
            </svg>
            ${new URL(site.url).hostname}
          </header>
          <h1>${title}<span>.</span></h1><p>${subtitle}</p>
        </section>
      </main><script>${script}</script>`);
    browse("load-html", page);
    browse("js", "document.fonts.ready.then(() => true)");
    browse("screenshot", "--viewport", png);
    await sharp(png).png({ palette: true, colours: 128, dither: 0 }).toFile("assets/images/og/" + key + ".png");
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
