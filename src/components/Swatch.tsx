function lum(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Colour chip; label colour picked by contrast so every swatch stays readable. */
export function Swatch({ name, hex, role }: { name: string; hex: string; role: string }) {
  const light = lum(hex) > 0.4;
  return (
    <li className="overflow-hidden rounded-2xl border border-line">
      <div className="flex aspect-[4/3] flex-col justify-end p-4" style={{ background: hex, color: light ? "#1A1033" : "#FFFFFF" }}>
        <span className="font-bold">{name}</span>
        <span className="font-mono text-xs uppercase tracking-wider opacity-90">{hex}</span>
      </div>
      <p className="px-4 py-3 text-sm text-muted">{role}</p>
    </li>
  );
}
