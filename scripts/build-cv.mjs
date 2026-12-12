// Builds public/cv/rubiks-cv-olatunde-durojaiye.pdf from cv/cv.html with headless Chrome.
// Usage: npm run cv   (set CHROME=/path/to/chrome if it isn't in the default place)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = new URL("..", import.meta.url).pathname;
const chrome =
  process.env.CHROME ||
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => fs.existsSync(p));
if (!chrome) throw new Error("Chrome not found. Set CHROME=/path/to/chrome");

// Same generator as src/components/Maze.tsx, so the sidebar matches the site's pattern.
function maze(cols, rows, seed, cell = 22) {
  const rand = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
  const walls = Array.from({ length: rows }, () => Array.from({ length: cols }, () => [1, 1, 1, 1]));
  const dirs = [[-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1]];
  const stack = [[0, 0]];
  seen[0][0] = true;
  while (stack.length) {
    const [r, c] = stack.at(-1);
    const next = dirs.filter(([dr, dc]) => seen[r + dr]?.[c + dc] === false);
    if (!next.length) { stack.pop(); continue; }
    const [dr, dc, w, o] = next[Math.floor(rand() * next.length)];
    walls[r][c][w] = 0; walls[r + dr][c + dc][o] = 0; seen[r + dr][c + dc] = true; stack.push([r + dr, c + dc]);
  }
  let d = "";
  walls.forEach((row, r) => row.forEach(([t, ri, b, l], c) => {
    const x = c * cell, y = r * cell;
    if (t) d += `M${x} ${y}h${cell}`;
    if (l) d += `M${x} ${y}v${cell}`;
    if (r === rows - 1 && b) d += `M${x} ${y + cell}h${cell}`;
    if (c === cols - 1 && ri) d += `M${x + cell} ${y}v${cell}`;
  }));
  return `<svg viewBox="0 0 ${cols * cell} ${rows * cell}" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;
}

const mark = fs.readFileSync(path.join(root, "public/brand/rubiks-mark-reversed.svg"), "utf8");
const html = fs.readFileSync(path.join(root, "cv/cv.html"), "utf8").replace("{{MARK}}", mark).replace("{{MAZE}}", maze(11, 52, 11));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cv-"));
const htmlPath = path.join(tmp, "cv.html");
fs.writeFileSync(htmlPath, html);
const out = path.join(root, "public/cv/rubiks-cv-olatunde-durojaiye.pdf");
execFileSync(chrome, [
  "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=8000",
  `--user-data-dir=${path.join(tmp, "profile")}`, `--print-to-pdf=${out}`, `file://${htmlPath}`,
], { stdio: "ignore" });
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`wrote ${path.relative(root, out)}`);
