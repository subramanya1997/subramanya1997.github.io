import { drawCity, cityMotion } from "./cities";

export const landscapes = [
  { id: "lake", name: "Alpine lake", description: "An ASCII sunset over snow-capped mountains, pines and a sailboat" },
  { id: "coast", name: "Pacific coast", description: "An ASCII lighthouse above breaking waves and sea stacks" },
  { id: "desert", name: "Desert dusk", description: "An ASCII desert with saguaros, mesas and drifting sand" },
] as const;

export const cities = [
  { id: "sf", name: "San Francisco", description: "The Golden Gate Bridge and San Francisco skyline in ASCII" },
  { id: "blr", name: "Bengaluru", description: "Vidhana Soudha and Bengaluru’s elevated metro in ASCII" },
  { id: "mys", name: "Mysore", description: "The domes, arches and festival lights of Mysore Palace in ASCII" },
  { id: "nyc", name: "New York", description: "The Manhattan skyline and a passing ferry in ASCII" },
] as const;

export type City = typeof cities[number]["id"];
type Scene = typeof landscapes[number]["id"] | City;
const rows = 45;
const shore = 28;
const aspect = 1.6;

// Stable paper texture, including while playback is paused or the theme changes.
function grain(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function createLandscape(canvas: HTMLCanvasElement, scene: Scene) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const style = getComputedStyle(canvas);
  const dark = style.colorScheme === "dark";
  const cols = canvas.width / 10;
  const colors = {
    sf: dark ? ["#aadbd9", "#ff805c"] : ["#185254", "#dc4924"],
    blr: dark ? ["#b6ddc8", "#ffbe68"] : ["#155545", "#d87812"],
    mys: dark ? ["#ffcd7c", "#ff8670"] : ["#743449", "#de641f"],
    nyc: dark ? ["#b7caf8", "#ffbc87"] : ["#293d68", "#e36c39"],
  };
  const isCity = scene === "sf" || scene === "blr" || scene === "mys" || scene === "nyc";
  const [ink, sun] = isCity ? colors[scene] :
    [dark ? "#c7e1d8" : "#1a3434", style.getPropertyValue("--sunset").trim()];
  const paper = style.getPropertyValue("--paper").trim();
  const sunX = scene === "mys" ? cols / 2 + 27 :
    Math.round(({ lake: 76, coast: 42, desert: 62, sf: 45, blr: 29, nyc: 30 })[scene] * cols / 120);
  const sunY = scene === "lake" ? 11 : scene === "sf" || scene === "mys" ? 9 : 14;
  const radius = scene === "mys" ? 9 : 12;
  const layer = document.createElement("canvas");
  layer.width = canvas.width;
  layer.height = canvas.height;
  const still = layer.getContext("2d")!;
  let pen = still;
  for (const context of [ctx, still]) {
    context.font = 'bold 17px "Courier New", monospace';
    context.textBaseline = "middle";
  }

  function type(x: number, y: number, text: string, opacity = 1, color = ink) {
    pen.fillStyle = color;
    pen.globalAlpha = Math.max(0, Math.min(1, opacity));
    pen.fillText(text, Math.round(x * 10), Math.round(y * 16) + 8);
  }

  function erase(x: number, y: number, width: number) {
    pen.globalAlpha = 1;
    pen.fillStyle = paper;
    pen.fillRect(Math.round(x * 10), Math.round(y * 16), width * 10, 16);
  }

  // Linear segments set the ridgeline. Diagonal runs of related glyphs
  // suggest rock faces, with open paper forming snow on the sunlit slopes.
  function ridge(points: number[][], strength: number, snow = false) {
    for (let i = 1; i < points.length; i++) {
      const [start, a] = points[i - 1];
      const [end, b] = points[i];
      const slope = (b - a) / (end - start);
      for (let x = start; x < end; x++) {
        const top = Math.round(a + (x - start) * slope + grain(x, a) * 1.25);
        for (let y = top; y <= shore; y++) {
          const depth = y - top;
          const face = slope < 0 ? -1 : 1;
          const r = grain(x, y);
          const streak = grain(Math.floor((x - face * y * 1.3 + r) / 2), a);
          const shade = (0.17 + 0.47 * streak + 0.36 * r) * (slope < 0 ? 1 : 0.68);
          const bare = snow && depth < 1 + streak * 7 && y < 20;
          const chars = bare ? "   .:/%#" : " .:+*#%%@@";
          let glyph = chars[Math.floor(shade * chars.length)];
          if (!depth) glyph = Math.abs(slope) < 0.2 ? "_" : face < 0 ? "/" : "\\";
          if (bare && glyph === "/") glyph = face < 0 ? "/" : "\\";
          erase(x, y, 1);
          type(x, y, glyph, strength * (0.5 + shade));
        }
      }
    }
  }

  function pine(x: number, base: number, size: number, opacity: number) {
    for (let j = 0; j < size; j++) {
      const w = Math.floor(j * (j % 3 === 0 ? 0.23 : 0.32));
      const y = base - size + j;
      if (opacity === 1) erase(x - w, y, 2 * w + 1);
      for (let k = -w; k <= w; k++) {
        const r = grain(x + k, y);
        const edge = Math.abs(k) === w;
        const ch = !j ? "^" : !k ? "|" : edge ? (k > 0 ? "\\" : "/") : r > 0.5 ? "@" : "#";
        type(x + k, y, ch, opacity * (0.7 + 0.5 * r));
      }
    }
  }

  // Only moving objects are redrawn each frame. Keep the skyline or
  // terrain on a transparent layer in front of the sky.
  const grid = { cols, shore, type, erase, ink, sun, grain };
  if (isCity) {
    drawCity(scene, grid);
  } else if (scene === "lake") {
    ridge([[0,23],[22,13],[31,17],[48,12],[60,19],[66,16],[70,18],[79,13],[82,14],[90,10],[110,19],[120,16]], 0.37, true);
    ridge([[0,23],[10,19],[17,14],[22,16],[31,10],[33,11],[40,5],[47,11],[50,10],[59,17],[64,19],[70,24],[78,27],[84,29]], 0.9, true);
    ridge([[55,29],[77,22],[85,17],[90,19],[100,13],[105,17],[110,16],[120,22]], 0.72, true);
    for (let x = 0; x < cols; x++) {
      const h = Math.abs(x - 65) / 7;
      const base = shore + 1 + Math.floor(h * h / 6);
      const size = Math.round(h * (0.45 + grain(x, 1)));
      pine(x, base, size, 0.68);
    }
    for (const [x, base, size] of [[25, 33, 9], [18, 36, 15], [9, 39, 21], [14, 38, 10],
      [97, 31, 7], [104, 34, 12], [112, 36, 19], [108, 36, 9]]) {
      pine(x, base, size, 1);
    }
  } else if (scene === "coast") {
    ridge([[0,23],[13,21],[21,24],[32,26],[46,29]], 0.35);
    ridge([[0,27],[17,25],[20,19],[25,18],[30,26],[42,29]], 0.88);
    ridge([[62,29],[73,26],[80,22],[102,22],[120,17]], 1);
    const tower = [
      "      +      ", "     /|\\     ", "   /#####\\   ", "   |*###*|   ",
      "  ========== ", "    |::#|    ", "    |:.#|    ", "    |###|    ",
      "   /####|\\   ", "   |:: .#|   ", "   |:[] #|   ", "   |::::#|   ",
      "  /######|\\  ", "  |######@|  ", "  |: .  ##|  ", "  |:.|@|##|  ",
    ];
    tower.forEach((line, y) => type(82, 7 + y, line, 1, [7,8,12,13].includes(y) ? sun : ink));
    for (let i = 0; i < 6; i++) pine(101 + i * 3, 24, 5 + i * 2, 1);
  } else {
    ridge([[0,25],[21,21],[24,14],[40,14],[43,21],[70,27],[83,22],[87,13],[97,13],[99,22],[120,25]], 0.42);
    ridge([[0,20],[9,19],[15,9],[25,9],[29,19],[35,21],[38,16],[43,16],[45,22],[65,29]], 0.88);
    ridge([[63,29],[81,24],[91,22],[96,17],[101,17],[104,24],[120,25]], 0.76);
  }

  // Keep the sun behind both clouds and terrain without re-typesetting
  // hundreds of glyphs per frame. Its cache is only the size of the disc.
  const disc = document.createElement("canvas");
  const height = Math.floor(radius / aspect);
  disc.width = (radius * 2 + 1) * 10;
  disc.height = (height * 2 + 1) * 16;
  pen = disc.getContext("2d")!;
  pen.font = still.font;
  pen.textBaseline = "middle";
  for (let y = -height; y <= height; y++) {
    const w = Math.floor(Math.sqrt(radius ** 2 - (y * aspect) ** 2));
    for (let x = -w; x <= w; x++) {
      type(radius + x, height + y, y > 1 && y % 2 === 0 ? "=" : "@", 1, sun);
    }
  }

  function sky(t: number) {
    pen.globalAlpha = 1;
    pen.drawImage(disc, (sunX - radius) * 10, (sunY - height) * 16);
    for (let i = 0; i < 9; i++) {
      const x = ((i * 37 + 9 + t * (1.3 + i / 8)) % (cols + 30)) - 18;
      const y = 2 + ((i * 5 + 3) % 13);
      type(x, y, i % 2 ? "  ...----::--..  " : " ..--==---.. ", 0.3);
      type(x + 4, y - 1, "..---..", 0.22);
    }
    flock(t, 0, 1);
    flock(t, 1, 0.7);
  }

  // Two chevrons of birds cross at different heights. Each wing is a pair
  // of dash glyphs hinged at the shoulder, with the tip trailing the beat.
  function flock(t: number, group: number, size: number) {
    const span = cols + 16;
    const lead = span * (1.25 + group * 0.5) - (t * 9.5) % span;
    const altitude = 6 + group * 1.3 + 1.35 * Math.sin(t * 0.75 + group);
    for (const [i, dx, dy] of [[0, 0, 0], [1, 6, -2.3], [2, 7.5, 2], [3, 13, -3.3], [4, 16, 3.2]]) {
      const x = (lead + dx * size) % span - 8;
      if (x < -4 || x > cols + 4) continue;
      const phase = t * (5.2 + i * 0.08) + i * 1.6;
      const y = altitude + dy * size + Math.sin(t * 1.6 + i) * 0.45;
      const scale = size * (i === 0 ? 1.32 : 1.05);
      pen.save();
      pen.translate(x * 10, y * 16);
      pen.scale(scale, scale * 1.25);
      pen.fillStyle = ink;
      pen.globalAlpha = group ? 0.9 : 1;
      pen.font = 'bold 23px "Courier New", monospace';
      for (const side of [-1, 1]) {
        pen.save();
        pen.scale(side, 1);
        pen.rotate(-0.45 - 0.52 * Math.sin(phase));
        pen.fillText("-", -2, 0);
        pen.translate(10, 0);
        pen.rotate(0.65 + 0.25 * Math.cos(phase));
        pen.fillText("-", -2, 0);
        pen.restore();
      }
      pen.restore();
    }
  }

  // Paint short runs of water at a time. A separate run for the reflection
  // lets its edge move independently without switching colour at every cell.
  const water = !["desert", "blr", "mys"].includes(scene);
  const step = 8;
  const waves = water ? Array.from({ length: rows - shore - 1 }, (_, i) => {
    const y = shore + i + 1;
    const depth = y - shore;
    const noise = Float32Array.from({ length: cols }, (_, x) => grain(x, y));
    return { y, noise, phase: 18 * grain(1, y), fade: 1 - (depth / 17) ** 2, width: 13 - depth / 2 };
  }) : [];

  function ripples(t: number) {
    for (const { y, noise, phase, fade, width } of waves) {
      for (let start = 0; start < cols; start += step) {
        const edge = Math.abs(start + step / 2 - cols / 2) / (cols / 2);
        const strength = 0.27 + edge ** 3 * 0.78;
        let line = "";
        let light = "";
        for (let x = start; x < start + step; x++) {
          const wave = Math.sin(x * 0.36 + t * 1.7 + phase);
          const r = noise[x];
          const reflect = Math.abs(x - sunX + wave * 4) < width * (0.5 + r);
          const visible = r + wave * 0.3 >= 0.52 - (reflect ? 1 : strength) * 0.26;
          const glyph = wave > 0.48 ? "=" : r > 0.58 ? "-" : "~";
          line += visible && !reflect ? glyph : " ";
          light += visible && reflect ? glyph : " ";
        }
        if (line.trim()) type(start, y, line, strength * fade);
        if (light.trim()) type(start, y, light, fade, sun);
      }
    }
  }

  function sailboat(t: number) {
    const x = 51 + 17 * Math.sin(t * 0.14);
    const y = 36 + 0.23 * Math.sin(t * 2);
    ["    |", "   /|\\", "  /#|#\\", " /##|##\\", "/###|###\\"].forEach((line, i) => {
      erase(x + 4 - i, y - 5 + i, i * 2 + 1);
      type(x, y - 5 + i, line, 1, i ? sun : ink);
    });
    type(x - 1, y, "\\_________/");
    type(x + Math.sin(t * 2), y + 1, "~~~~~~~~~", 0.6);
  }

  function desert(t: number) {
    for (let x = 0; x < cols; x++) {
      const dune = Math.round(35 + 3 * Math.sin(x * 0.065));
      for (let y = shore + 1; y < rows; y++) {
        const wind = Math.cos(x * 0.2 - t + y * 3);
        const r = grain(x, y);
        const fade = (rows - y) / (rows - shore);
        if (y === dune) type(x, y, "_", fade);
        else if (r > 0.35 + wind * 0.15) type(x, y, r > 0.8 ? "-" : ".", fade * 0.7);
      }
    }
    cactus(21, 25);
    cactus(96, 21);
  }

  function cactus(x: number, y: number) {
    const trunk = ["    ##", "   |@@|", "   |@@|  #", "#  |@@| |#|", "|#||@@| |#|", "|#||@@|_/#/", "|#||@@@@#/", "\\#_|@@|", " \\#@@@|", "   |@@|", "   |@@|", "   |@@|"];
    trunk.forEach((row, i) => type(x, y + i, row));
  }

  return (t: number) => {
    pen = ctx;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sky(t);
    if (water) ripples(t);
    ctx.globalAlpha = 1;
    ctx.drawImage(layer, 0, 0);
    if (isCity) cityMotion(scene, grid, t);
    if (scene === "lake") sailboat(t);
    if (scene === "coast") type(85, 10, "|*###*|", 0.5 + 0.5 * Math.cos(t * 1.4), sun);
    if (scene === "desert") desert(t);
  };
}
