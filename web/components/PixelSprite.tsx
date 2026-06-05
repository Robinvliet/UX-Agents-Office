// Rendert een sprite-map (array van strings) naar een crisp SVG van <rect>'s.
// Rijen mogen verschillende lengtes hebben.
//
// Twee modi:
//  - enkel-kleur: 'filledChars' bepaalt welke tekens gevuld worden met 'color'.
//  - palette: een map van teken -> kleur (tekens die ontbreken blijven leeg).
//
// Standaardkleur is 'currentColor' zodat de sprite meekleurt met het thema.

type Props = {
  map: string[];
  size?: number;
  color?: string;
  palette?: Record<string, string>;
  className?: string;
  title?: string;
  filledChars?: string;
};

export default function PixelSprite({
  map,
  size = 64,
  color = "currentColor",
  palette,
  className,
  title,
  filledChars = "#",
}: Props) {
  const rows = map.length;
  const cols = map.reduce((m, r) => Math.max(m, r.length), 0);
  const rects: { x: number; y: number; fill: string }[] = [];

  for (let y = 0; y < rows; y++) {
    const row = map[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (palette) {
        const fill = palette[ch];
        if (fill) rects.push({ x, y, fill });
      } else if (filledChars.includes(ch)) {
        rects.push({ x, y, fill: color });
      }
    }
  }

  const span = Math.max(rows, cols);
  const width = (cols / span) * size;
  const height = (rows / span) * size;

  return (
    <svg
      className={`pixelated ${className ?? ""}`}
      width={width}
      height={height}
      viewBox={`0 0 ${cols} ${rows}`}
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={1.02} height={1.02} fill={r.fill} />
      ))}
    </svg>
  );
}
