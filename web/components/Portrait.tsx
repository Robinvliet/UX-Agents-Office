import PixelSprite from "./PixelSprite";

// Pixel-portretten (head & shoulders) per agent — outline-stijl, monochroom,
// kleurt mee met het thema via currentColor. '#' = inkt, rest leeg.
export const PORTRAITS: Record<string, string[]> = {
  // Anniko — kort haar met zijscheiding (Hand-off Beoordelaar)
  handoff: [
    "    ######    ",
    "   ########   ",
    "  ##########  ",
    "  ##........  ",
    "  ##......##  ",
    "  #........#  ",
    "  #.##..##.#  ",
    "  #........#  ",
    "  #...##...#  ",
    "  #........#  ",
    "  #..####..#  ",
    "  #........#  ",
    "   #......#   ",
    "    ######    ",
    "     #..#     ",
    "  ##########  ",
    " ############ ",
  ],
  // Irene — lang haar dat het gezicht omlijst (Prototype Tester)
  prototype: [
    "    ######    ",
    "  ##########  ",
    " ############ ",
    " ############ ",
    " ###......### ",
    " ##........## ",
    " ##.##..##.## ",
    " ##........## ",
    " ##...##...## ",
    " ##........## ",
    " ##..####..## ",
    " ##........## ",
    " ###......### ",
    " ###.####.### ",
    "   #......#   ",
    "  ##########  ",
    " ############ ",
  ],
  // Julia — haar in een knot (UX Reviewer)
  uxreview: [
    "     ####     ",
    "    ######    ",
    "   ########   ",
    "  ##########  ",
    "  ##########  ",
    "  ##......##  ",
    "  #........#  ",
    "  #.##..##.#  ",
    "  #........#  ",
    "  #...##...#  ",
    "  #........#  ",
    "  #..####..#  ",
    "   #......#   ",
    "    ######    ",
    "     #..#     ",
    "  ##########  ",
    " ############ ",
  ],
};

type Props = { agentId: string; size?: number; className?: string; title?: string };

export default function Portrait({ agentId, size = 56, className, title }: Props) {
  const map = PORTRAITS[agentId] ?? PORTRAITS.handoff;
  return <PixelSprite map={map} size={size} className={className} title={title} />;
}
