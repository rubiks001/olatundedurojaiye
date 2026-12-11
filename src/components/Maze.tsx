/**
 * Soft maze graphic (brand "graphics: soft maze behind hero sections").
 * Deterministic: generated at build time from a fixed seed, so it never changes between renders.
 */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function buildMaze(cols: number, rows: number, seed: number) {
  const rand = rng(seed);
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  // walls[r][c] = [top, right, bottom, left]
  const walls = Array.from({ length: rows }, () => Array.from({ length: cols }, () => [true, true, true, true]));
  const stack: [number, number][] = [[0, 0]];
  visited[0][0] = true;
  const dirs: [number, number, number, number][] = [
    [-1, 0, 0, 2],
    [0, 1, 1, 3],
    [1, 0, 2, 0],
    [0, -1, 3, 1],
  ];
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const options = dirs.filter(([dr, dc]) => {
      const nr = r + dr, nc = c + dc;
      return nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc];
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const [dr, dc, w, ow] = options[Math.floor(rand() * options.length)];
    walls[r][c][w] = false;
    walls[r + dr][c + dc][ow] = false;
    visited[r + dr][c + dc] = true;
    stack.push([r + dr, c + dc]);
  }
  const s = 24;
  let d = "";
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = c * s, y = r * s, [t, rt, b, l] = walls[r][c];
      if (t) d += `M${x} ${y}h${s}`;
      if (l) d += `M${x} ${y}v${s}`;
      if (r === rows - 1 && b) d += `M${x} ${y + s}h${s}`;
      if (c === cols - 1 && rt) d += `M${x + s} ${y}v${s}`;
    }
  return { d, w: cols * s, h: rows * s };
}

export function Maze({ className = "", cols = 40, rows = 24, seed = 7 }: { className?: string; cols?: number; rows?: number; seed?: number }) {
  const { d, w, h } = buildMaze(cols, rows, seed);
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none ${className}`}
    >
      <path d={d} stroke="var(--maze)" strokeWidth="2" strokeLinecap="square" fill="none" />
    </svg>
  );
}
