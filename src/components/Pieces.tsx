/** "The pieces": a trail of small isometric cubes, always shrinking in one direction, never a grid. */
function Cube({ x, size, mix }: { x: number; size: number; mix: number }) {
  const h = size / 2;
  const cy = 12;
  const faces = [
    ["#4C1D95", "#7C3AED", "#FFFFFF"],
    ["#4C1D95", "#0A5CFF", "#7C3AED"],
    ["#7C3AED", "#0A5CFF", "#FFFFFF"],
  ][mix % 3];
  const top = `${x},${cy - h} ${x + size * 0.866},${cy - h / 2} ${x},${cy} ${x - size * 0.866},${cy - h / 2}`;
  const left = `${x - size * 0.866},${cy - h / 2} ${x},${cy} ${x},${cy + h} ${x - size * 0.866},${cy + h / 2}`;
  const right = `${x + size * 0.866},${cy - h / 2} ${x},${cy} ${x},${cy + h} ${x + size * 0.866},${cy + h / 2}`;
  return (
    <g>
      <polygon points={left} fill={faces[0]} />
      <polygon points={right} fill={faces[1]} />
      <polygon points={top} fill={faces[2]} stroke="#4C1D95" strokeWidth={0.6} strokeLinejoin="round" />
    </g>
  );
}

export function Pieces({ className = "h-6 w-20" }: { className?: string }) {
  const sizes = [10, 8, 6.2, 4.6, 3.4];
  let x = 10;
  return (
    <svg aria-hidden="true" viewBox="0 0 80 24" className={className}>
      {sizes.map((s, i) => {
        const el = <Cube key={i} x={x} size={s} mix={i} />;
        x += s * 1.7 + 4;
        return el;
      })}
    </svg>
  );
}
