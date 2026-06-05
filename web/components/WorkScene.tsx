import PixelIcon from "./PixelIcon";

type Rect = [x: number, y: number, w: number, h: number];

const ink = (r: Rect[], k = "i") =>
  r.map(([x, y, w, h], i) => (
    <rect key={k + i} x={x} y={y} width={w} height={h} fill="currentColor" />
  ));
const paper = (r: Rect[], k = "p") =>
  r.map(([x, y, w, h], i) => (
    <rect key={k + i} x={x} y={y} width={w} height={h} style={{ fill: "var(--background)" }} />
  ));

const floor = (y: number, x0: number, x1: number): Rect[] => {
  const out: Rect[] = [];
  for (let x = x0; x <= x1; x += 4) out.push([x, y, 2, 1]);
  return out;
};

// ---------------------------------------------------------------------------
// Solo: iemand achter een bureau met een scherm (meer detail).
// ---------------------------------------------------------------------------
function SoloDesk({ working }: { working: boolean }) {
  return (
    <svg viewBox="0 0 64 52" width="100%" height="100%" className="pixelated block">
      {ink(floor(50, 4, 60))}

      {/* plant (links, detail) */}
      {ink([
        [8, 31, 1, 5],
        [10, 30, 1, 6],
        [12, 31, 1, 5],
        [7, 36, 5, 1],
        [8, 37, 3, 1],
      ])}

      {/* persoon: silhouet + outline */}
      {paper([
        [26, 8, 12, 12],
        [30, 20, 4, 3],
        [22, 23, 20, 16],
        [19, 25, 3, 12],
        [41, 25, 3, 12],
      ])}
      <g className={working ? "anim-bob" : undefined}>
        {ink([
          // haar
          [25, 6, 14, 4],
          [25, 9, 2, 3],
          [37, 9, 2, 4],
          // hoofd-outline
          [26, 10, 1, 10],
          [37, 10, 1, 10],
          [26, 19, 12, 1],
          [25, 13, 1, 2],
          [38, 13, 1, 2],
          // neus + mond
          [31, 16, 1, 2],
          [30, 18, 4, 1],
          // nek
          [30, 20, 1, 3],
          [33, 20, 1, 3],
          // schouders + pak
          [22, 23, 20, 1],
          [28, 24, 1, 9],
          [35, 24, 1, 9],
          [31, 25, 2, 9],
          // armen
          [19, 25, 1, 12],
          [21, 25, 1, 12],
          [41, 25, 1, 12],
          [43, 25, 1, 12],
        ])}
        {/* ogen (knipperen) */}
        <g className={working ? "anim-blink" : undefined}>
          {ink([
            [29, 13, 2, 2],
            [34, 13, 2, 2],
          ])}
        </g>
      </g>

      {/* bureau (vóór de persoon) */}
      {paper([[3, 38, 58, 4]], "deskp")}
      {ink([
        [3, 38, 58, 1],
        [3, 41, 58, 1],
        [3, 38, 1, 4],
        [60, 38, 1, 4],
        [9, 42, 2, 8],
        [53, 42, 2, 8],
      ])}

      {/* monitor */}
      {paper([[24, 24, 18, 13]], "monp")}
      {ink([
        [24, 24, 18, 1],
        [24, 36, 18, 1],
        [24, 24, 1, 13],
        [41, 24, 1, 13],
        [31, 37, 4, 1],
      ])}

      {/* scherm-inhoud / resultaat */}
      {working ? (
        <>
          <g className="anim-stroke">{ink([[27, 27, 11, 1]], "s0")}</g>
          <g className="anim-stroke" style={{ animationDelay: "0.9s" }}>
            {ink([[27, 30, 7, 1]], "s1")}
          </g>
          <g className="anim-stroke" style={{ animationDelay: "1.8s" }}>
            {ink([[27, 33, 12, 1]], "s2")}
          </g>
        </>
      ) : (
        ink([
          [33, 28, 1, 1],
          [32, 29, 1, 1],
          [28, 30, 1, 1],
          [31, 30, 1, 1],
          [29, 31, 1, 1],
          [30, 31, 1, 1],
        ])
      )}

      {/* toetsenbord */}
      {paper([[26, 39, 14, 2]], "kbp")}
      {ink([
        [26, 39, 14, 1],
        [26, 39, 1, 2],
        [39, 39, 1, 2],
        [29, 40, 1, 1],
        [32, 40, 1, 1],
        [35, 40, 1, 1],
      ])}

      {/* handen (typen) */}
      <g className={working ? "anim-type" : undefined}>
        {paper([
          [28, 37, 3, 2],
          [35, 37, 3, 2],
        ])}
        {ink([
          [28, 37, 3, 1],
          [35, 37, 3, 1],
        ])}
      </g>

      {/* mok + stoom */}
      {paper([[50, 33, 6, 5]], "mugp")}
      {ink([
        [50, 33, 6, 1],
        [50, 37, 6, 1],
        [50, 33, 1, 5],
        [55, 33, 1, 5],
        [56, 34, 1, 3],
      ])}
      {working && (
        <g className="anim-float">
          {ink([
            [51, 30, 1, 1],
            [53, 29, 1, 1],
            [52, 28, 1, 1],
          ])}
        </g>
      )}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Meeting: twee mensen aan een bureau die over een digitaal ontwerp praten.
// ---------------------------------------------------------------------------
function Meeting({ working }: { working: boolean }) {
  return (
    <svg viewBox="0 0 72 52" width="100%" height="100%" className="pixelated block">
      {ink(floor(50, 4, 68))}

      {/* persoon A (links, kijkt naar rechts) */}
      {paper([
        [8, 14, 11, 11],
        [3, 25, 16, 15],
        [16, 27, 9, 3],
      ])}
      <g className={working ? "anim-bob" : undefined}>
        {ink([
          [8, 12, 11, 4],
          [8, 15, 2, 4],
          [8, 16, 1, 9],
          [18, 16, 1, 9],
          [8, 24, 11, 1],
          [13, 18, 2, 2],
          [16, 18, 2, 2],
          [13, 21, 4, 1],
        ])}
      </g>
      {ink([
        [3, 25, 16, 1],
        [3, 25, 1, 15],
        [18, 25, 1, 15],
        [9, 25, 1, 5],
        [12, 25, 1, 5],
        // arm wijst naar scherm
        [16, 27, 9, 1],
        [16, 29, 9, 1],
        [24, 27, 2, 3],
      ])}

      {/* persoon B (rechts, kijkt naar links) */}
      {paper([
        [53, 14, 11, 11],
        [53, 25, 16, 15],
        [47, 27, 9, 3],
      ])}
      <g className={working ? "anim-bob" : undefined}>
        {ink([
          [53, 12, 11, 4],
          [62, 15, 2, 4],
          [53, 16, 1, 9],
          [63, 16, 1, 9],
          [53, 24, 11, 1],
          [54, 18, 2, 2],
          [57, 18, 2, 2],
          [55, 21, 4, 1],
        ])}
      </g>
      {ink([
        [53, 25, 16, 1],
        [53, 25, 1, 15],
        [68, 25, 1, 15],
        [59, 25, 1, 5],
        [62, 25, 1, 5],
        [47, 27, 9, 1],
        [47, 29, 9, 1],
        [46, 27, 2, 3],
      ])}

      {/* bureau */}
      {paper([[2, 40, 68, 4]], "deskp")}
      {ink([
        [2, 40, 68, 1],
        [2, 43, 68, 1],
        [2, 40, 1, 4],
        [69, 40, 1, 4],
        [9, 44, 2, 7],
        [61, 44, 2, 7],
      ])}

      {/* centraal scherm met het ontwerp */}
      {paper([[27, 18, 20, 20]], "scrp")}
      {ink([
        [27, 18, 20, 1],
        [27, 37, 20, 1],
        [27, 18, 1, 20],
        [46, 18, 1, 20],
        [35, 38, 4, 1],
        // mini-wireframe
        [30, 21, 14, 2],
        [30, 25, 6, 1],
        [30, 31, 6, 1],
        [30, 25, 1, 7],
        [35, 25, 1, 7],
        [38, 25, 6, 1],
        [38, 31, 6, 1],
        [38, 25, 1, 7],
        [43, 25, 1, 7],
        [31, 34, 8, 2],
      ])}
      {working && (
        <g className="anim-caret">{ink([[44, 21, 1, 3]], "cur")}</g>
      )}

      {/* tekstballonnen (afwisselend) */}
      {working && (
        <>
          <g className="anim-talk-a">
            {paper([[3, 2, 16, 9]], "ba")}
            {ink([
              [3, 2, 16, 1],
              [3, 10, 16, 1],
              [3, 2, 1, 9],
              [18, 2, 1, 9],
              [6, 11, 2, 2],
              [7, 6, 1, 1],
              [10, 6, 1, 1],
              [13, 6, 1, 1],
            ])}
          </g>
          <g className="anim-talk-b">
            {paper([[53, 2, 16, 9]], "bb")}
            {ink([
              [53, 2, 16, 1],
              [53, 10, 16, 1],
              [53, 2, 1, 9],
              [68, 2, 1, 9],
              [64, 11, 2, 2],
              [57, 6, 1, 1],
              [60, 6, 1, 1],
              [63, 6, 1, 1],
            ])}
          </g>
        </>
      )}
    </svg>
  );
}

type Props = {
  variant?: "desk" | "meeting";
  state?: "working" | "done";
  className?: string;
};

export default function WorkScene({ variant = "desk", state = "working", className }: Props) {
  const working = state === "working";

  return (
    <div className={`relative ${className ?? ""}`}>
      {variant === "meeting" ? <Meeting working={working} /> : <SoloDesk working={working} />}

      {/* zwevende motieven */}
      <PixelIcon name="cursor" size={24} className="anim-float absolute right-[7%] top-[12%]" />
      <PixelIcon name="sparkle" size={16} className="anim-float2 absolute left-[8%] top-[6%]" />

      {!working && (
        <div className="box shadow-hard-sm absolute right-[8%] top-[6%] flex items-center gap-2 bg-[var(--background)] px-2 py-1">
          <PixelIcon name="check" size={14} />
          <span className="font-pixel text-[8px]">KLAAR</span>
        </div>
      )}
    </div>
  );
}
