import type { City } from "./scenes";

interface Grid {
  cols: number;
  shore: number;
  ink: string;
  sun: string;
  type(x: number, y: number, text: string, opacity?: number, color?: string): void;
  erase(x: number, y: number, width: number): void;
  grain(x: number, y: number): number;
}

// Landmarks keep their proportions on both the 120 and 160 column canvases.
export function drawCity(city: City, grid: Grid) {
  const { cols, shore, type, erase, ink, sun, grain } = grid;
  const at = (fraction: number) => Math.round(fraction * cols);

  function building(x: number, width: number, top: number, density: number, base = shore) {
    for (let y = top; y <= base; y++) {
      erase(x, y, width);
      for (let i = 0; i < width; i++) {
        const r = grain(x + i, y);
        const edge = i === 0 || i === width - 1;
        const mark = y === top ? "_" : edge ? "|" : r < 0.35 ? ":" : r < 0.78 ? "#" : "+";
        type(x + i, y, mark, density, !edge && r > 0.92 && density > 0.7 ? sun : ink);
      }
    }
  }

  function blocks(start: number, end: number, top: number, range: number, density: number) {
    for (let x = start; x < end;) {
      const width = 3 + Math.floor(grain(x, range) * 6);
      building(x, width, top + Math.floor(grain(x, top) * range), density);
      x += width;
    }
  }

  function spire(x: number, top: number, length: number) {
    type(x, top, "+", 1, sun);
    for (let i = 1; i <= length; i++) type(x, top + i, "|");
  }

  function dome(x: number, top: number, radius: number) {
    spire(x, top - 2, 1);
    for (let i = 0; i <= radius; i++) {
      const w = Math.round(Math.sqrt(radius ** 2 - (radius - i) ** 2));
      erase(x - w, top + i, w * 2 + 1);
      type(x - w, top + i, "/" + "#".repeat(Math.max(0, w * 2 - 1)) + "\\", 1, sun);
    }
    building(x - radius, radius * 2 + 1, top + radius + 1, 0.9);
  }

  if (city === "sf") {
    // The skyline rises behind the bridge's southern anchorage.
    blocks(0, at(0.6), 22, 6, 0.27);
    blocks(at(0.6), cols, 14, 10, 0.47);
    const pyramid = at(0.72);
    const tower = at(0.84);
    for (let i = 0; i < 20; i++) {
      const w = Math.floor(i / 4);
      erase(pyramid - w, i + 8, 2 * w + 1);
      type(pyramid - w, i + 8, w ? "/" + "|".repeat(2 * w - 1) + "\\" : "|");
    }
    building(tower - 4, 9, 9, 0.87);
    building(tower - 3, 7, 7, 0.78, 9);
    building(tower - 2, 5, 6, 0.74, 7);
    blocks(at(0.62), cols, 18, 8, 0.96);

    const left = at(0.18);
    const right = at(0.56);
    const span = right - left;
    for (let x = 0; x < at(0.78); x++) {
      // Quadratic main cable and vertical suspender ropes.
      const u = (x - left) / span;
      const y = 5 + (u < 0 ? -u * 35 : u > 1 ? (u - 1) * 35 : 48 * u * (1 - u));
      if (y < 21) type(x, y, "#", 1, sun);
      if (x % 3 === 0) {
        for (let h = Math.ceil(y); h < 21; h++) type(x, h, "|", 0.85, sun);
      }
      type(x, 21, "=", 1, sun);
      type(x, 22, x % 2 ? "/" : "\\", 0.95, sun);
    }
    for (const x of [left, right]) {
      for (let y = 4; y <= shore; y++) {
        erase(x - 3, y, 7);
        type(x - 3, y, [5, 9, 14, 20, 22].includes(y) ? "#######" : "##   ##", 1, sun);
      }
      type(x - 4, shore, "=========", 1);
    }
  } else if (city === "nyc") {
    blocks(0, cols, 14, 11, 0.44);
    blocks(0, cols, 18, 7, 0.78);
    const one = at(0.42);
    spire(one, 2, 5);
    for (let y = 8; y <= shore; y++) {
      const w = 3 + Math.floor((y - 8) / 7);
      erase(one - w, y, 2 * w + 1);
      type(one - w, y, "|" + "/".repeat(w) + "#".repeat(w - 1) + "|");
    }
    const empire = at(0.65);
    spire(empire, 1, 4);
    building(empire - 1, 3, 5, 1);
    building(empire - 3, 7, 8, 1);
    building(empire - 5, 11, 11, 1);
    building(empire - 7, 15, 19, 1);
    const chrysler = at(0.8);
    spire(chrysler, 6, 4);
    for (let i = 1; i < 5; i++) building(chrysler - i, i * 2 + 1, 8 + i * 2, 1);
    building(at(0.52), 8, 12, 0.9);
    building(at(0.89), 5, 10, 0.83);
    blocks(0, cols, 22, 5, 1);
  } else if (city === "mys") {
    drawPalace(grid);
  } else {
    blocks(0, cols, 15, 8, 0.38);
    const centre = at(0.51);
    const ub = at(0.84);
    building(ub - 5, 11, 12, 0.85);
    building(ub - 3, 7, 9, 0.85);
    type(ub - 6, 9, "=============");
    spire(ub, 4, 4);
    building(centre - 32, 65, 21, 0.86);
    for (const dx of [-29, -18, 18, 29]) dome(centre + dx, 15, 3);
    dome(centre, 8, 7);
    for (let y = 20; y <= 28; y++) {
      erase(centre - 33, y, 67);
      const row = y === 20 || y === 24 || y === 28 ? "=".repeat(67) : "||:".repeat(22) + "|";
      type(centre - 33, y, row, 0.9);
    }
    for (let i = 0; i < 4; i++) type(centre - 9 - i, 28 + i, "=".repeat(19 + 2 * i));
    for (let x = 0; x < cols; x++) {
      if (Math.abs(x - centre) < 34) continue;
      const h = 5 + Math.round(grain(x, 17) * 5 + Math.sin(x / 4) * 2);
      for (let y = 32 - h; y <= 32; y++) type(x, y, grain(x, y) > 0.5 ? "@" : "%", 0.9);
    }
    for (let x = 0; x < cols; x++) {
      type(x, 34, "=");
      if (x % 15 < 2) for (let y = 35; y < 42; y++) type(x, y, "#", (42 - y) / 7);
    }
  }
}

export function cityMotion(city: City, { cols, type, erase, sun }: Grid, t: number) {
  if (city === "sf") {
    for (let i = 0; i < 5; i++) {
      const x = (t * 6 + i * 19) % (cols * 0.7);
      type(x, 20, "o=o");
    }
    const boat = cols * 0.32 + 8 * Math.sin(t / 8);
    const wave = 34 + Math.sin(t) * 0.25;
    type(boat + 2, wave - 1, "_|_");
    type(boat, wave, "\\##|##/");
  } else if (city === "blr") {
    const x = (t * 13 + cols * 0.7) % (cols + 50) - 50;
    erase(x, 31, 47);
    erase(x, 32, 47);
    type(x, 31, "  " + "_".repeat(43));
    type(x, 32, "[|" + "[] [] [] [] | ".repeat(3) + "]\\");
    type(x, 33, "=".repeat(46), 1, sun);
    type(x + 45, 32, "*", 1, sun);
  } else if (city === "mys") {
    const centre = cols / 2;
    for (const y of [20, 24, 31]) {
      for (let x = -42; x <= 42; x += 2) {
        const glow = 0.62 + 0.38 * Math.sin(t * 2.8 - Math.abs(x) * 0.22 + y);
        type(centre + x, y, "*", glow, sun);
      }
    }
    for (let i = 0; i < 22; i++) {
      const x = centre + 49 * Math.sin(12 * i + t * 0.04);
      const y = 36 + 2 * Math.sin(t * 0.72 + i);
      type(x, y, i % 4 === 0 ? "+" : "*", 0.5 + 0.45 * Math.sin(i + t * 1.8), sun);
    }
  } else {
    const x = cols - ((t * 5 + cols * 0.31) % (cols + 20));
    const y = 35 + Math.sin(t * 1.5) * 0.2;
    type(x + 6, y - 3, "__|__");
    type(x + 3, y - 2, "[========]");
    type(x + 1, y - 1, "[o o o o o o o]", 1, sun);
    type(x, y, "\\###############/", 1, sun);
    type(x + 16, y + 0.3, "~~---...", 0.5);
  }
}

// Mysore Palace: a gilded central tower, red onion domes and a two-storey
// arcaded facade. The light strings are drawn separately above the masonry.
function drawPalace({ cols, type, erase, sun, grain }: Grid) {
  const centre = cols / 2;
  const gold = getComputedStyle(document.documentElement).colorScheme === "dark" ? "#ffe084" : "#b16b10";
  for (let x = 0; x < cols; x++) {
    const h = Math.floor(6 + 2 * Math.sin(x / 3) + grain(x, 1) * 4);
    for (let y = 32 - h; y < 33; y++) {
      type(x, y, grain(x, y) > 0.35 ? "%" : "@", 0.5);
    }
  }

  function tower(offset: number, top: number, color: string) {
    const x = centre + offset;
    const dome = ["    +", "    |", "   /|\\", "  /###\\ ", "/#######\\", "\\#######/", " ======="];
    dome.forEach((line, i) => {
      erase(x - 4 + line.search(/\S/), top + i, line.trim().length);
      type(x - 4, top + i, line, 1, color);
    });
    for (let y = top + 7; y <= 30; y++) {
      erase(x - 4, y, 9);
      type(x - 4, y, ["|/\\| |/\\|", "|||| ||||", "||#| |#||", "========="][(y - top - 7) % 4]);
    }
  }

  tower(0, 1, gold);
  for (const side of [-1, 1]) {
    tower(side * 38, 10, sun);
    tower(side * 17, 8, sun);
    tower(side * 8, 13, sun);
  }
  for (let i = 0; i < 14; i++) {
    const x = centre - 42 + i * 6;
    const arch = ["======", "|/--\\|", "||::||", "||##||", "======", "  /\\  ", " /  \\ ", "|    |", "| :: |", "| ## |", "| ## |", "======"];
    arch.forEach((line, j) => {
      erase(x, 20 + j, 6);
      type(x, 20 + j, line);
    });
  }
  for (let i = 0; i < 3; i++) type(centre - 45 - i, 32 + i, "=".repeat(91 + 2 * i), 0.8 - i * 0.2);
  for (let i = 0; i < 8; i++) {
    type(centre - 9 - 2 * i, 35 + i, "/ " + ". ".repeat(8 + 2 * i) + " \\", 0.7 - i / 12);
  }
}
