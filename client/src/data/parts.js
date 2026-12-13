// ─────────────────────────────────────────────────────────────
// Parts catalog: the digital version of the physical block set.
//
// Grid units (same as the 3D-printed kit):
//   1 cell  = 20 mm  horizontally (w = along x, d = along z)
//   1 level = 10 mm  vertically   (h)
// A wall brick is 3 levels tall (30 mm) = three plates stacked,
// the same 1:3 ratio as the printed parts in k.stl.
//
// `shape` tells the 3D code which geometry to draw.
// `studs` = whether the top has the small bumps other pieces lock onto.
// ─────────────────────────────────────────────────────────────

export const CELL_MM = 20
export const LEVEL_MM = 10

export const PARTS = [
  {
    id: 'wall-long',
    where: 'Wall body',
    name: 'Wall brick (long)',
    nameZh: '墙砖 · 长',
    category: 'Wall',
    size: { w: 4, d: 1, h: 3 },
    shape: 'box',
    studs: true,
    info:
      'The basic unit of the wall body. Ming-dynasty Great Wall bricks are commonly about 400 × 200 × 100 mm; the kit scales them onto a 20 mm module so every part fits the same grid.',
  },
  {
    id: 'wall-short',
    where: 'Wall body',
    name: 'Wall brick (short)',
    nameZh: '墙砖 · 短',
    category: 'Wall',
    size: { w: 2, d: 1, h: 3 },
    shape: 'box',
    studs: true,
    info:
      'Half-length brick used to stagger the joints between courses, so vertical seams never line up — the same running bond masons used on the real wall.',
  },
  {
    id: 'wall-closer',
    where: 'Corners and wall ends',
    name: 'Closer brick',
    nameZh: '墙砖 · 端头',
    category: 'Wall',
    size: { w: 1, d: 1, h: 3 },
    shape: 'box',
    studs: true,
    info:
      'A short “closer” that fills the odd gap at corners and wall ends, so a course can finish flush without breaking the staggered joints.',
  },
  {
    id: 'plate-2x2',
    where: 'Walkway and tower roof',
    name: 'Floor tile 2×2',
    nameZh: '方砖 2×2',
    category: 'Floor',
    size: { w: 2, d: 2, h: 1 },
    shape: 'box',
    studs: false,
    info:
      'Square paving tile for the walkway on top of the wall and tower roofs. Real Great Wall floor tiles are commonly about 400 × 400 mm.',
  },
  {
    id: 'plate-3x2',
    where: 'Levelling layers',
    name: 'Plate 3×2',
    nameZh: '薄片 3×2',
    category: 'Floor',
    size: { w: 3, d: 2, h: 1 },
    shape: 'box',
    studs: true,
    info:
      'A thin plate one level (10 mm) high. Three plates stack to the height of one wall brick, which lets courses of different heights line up.',
  },
  {
    id: 'plate-1x2',
    where: 'Gaps and edges',
    name: 'Plate 1×2',
    nameZh: '薄片 1×2',
    category: 'Floor',
    size: { w: 1, d: 2, h: 1 },
    shape: 'box',
    studs: true,
    info: 'A narrow plate for filling gaps and levelling courses.',
  },
  {
    id: 'cap-2',
    where: 'Top of the parapet',
    name: 'Coping cap 2×2',
    nameZh: '垛口压顶 2×2',
    category: 'Parapet',
    size: { w: 2, d: 2, h: 2 },
    shape: 'cap',
    studs: false,
    info:
      'Rounded cap laid along the top of the parapet. Its curved top sheds rainwater off the wall instead of letting it soak into the joints.',
  },
  {
    id: 'cap-3',
    where: 'Top of the parapet',
    name: 'Coping cap 3×2',
    nameZh: '垛口压顶 3×2',
    category: 'Parapet',
    size: { w: 3, d: 2, h: 2 },
    shape: 'cap',
    studs: false,
    info: 'Longer coping cap for wider merlons (the raised blocks between gaps in the parapet).',
  },
  {
    id: 'hole-slot',
    where: 'Parapet facing the enemy',
    name: 'Shooting-hole brick (slot)',
    nameZh: '射孔砖 · 横孔',
    category: 'Parapet',
    size: { w: 2, d: 1, h: 3 },
    shape: 'hole',
    hole: 'slot',
    studs: true,
    info:
      'Parapet brick with an opening facing the enemy, so defenders could shoot or look out while staying behind cover. Opening shapes vary along the wall; this is the horizontal slot.',
  },
  {
    id: 'hole-square',
    where: 'Parapet, near floor level',
    name: 'Shooting-hole brick (square)',
    nameZh: '射孔砖 · 方孔',
    category: 'Parapet',
    size: { w: 2, d: 1, h: 3 },
    shape: 'hole',
    hole: 'square',
    studs: true,
    info: 'Square opening variant, based on the team’s full-scale study models of shooting holes.',
  },
  {
    id: 'hole-star',
    where: 'Parapet, mid-height of a merlon',
    name: 'Shooting-hole brick (star)',
    nameZh: '射孔砖 · 星形孔',
    category: 'Parapet',
    size: { w: 2, d: 1, h: 3 },
    shape: 'hole',
    hole: 'star',
    studs: true,
    info: 'Star-shaped opening, as used on the exhibited enemy-tower model.',
  },
  {
    id: 'spout',
    where: 'Below the walkway edge',
    name: 'Water spout',
    nameZh: '吐水石',
    category: 'Drainage',
    size: { w: 1, d: 1, h: 1 },
    shape: 'spout',
    studs: false,
    info:
      'Drains standing water off the top of the wall. Spouts on the Great Wall usually face the inner side rather than the enemy side, so attackers could not use them to climb.',
  },
]

// Exhibition photo shown on the part card, by category
export const CATEGORY_PHOTO = {'Wall': 'tower-side', 'Floor': 'tower-deck', 'Parapet': 'tower-top', 'Drainage': 'spout-label'}

export const PART_BY_ID = Object.fromEntries(PARTS.map((p) => [p.id, p]))

// Colours from the "colourful Great Wall" study: the wall is not one grey.
export const COLORS = [
  { id: 'grey', hex: '#8f969c', name: 'Grey brick' },
  { id: 'light', hex: '#b9bec2', name: 'Pale grey' },
  { id: 'dark', hex: '#5f666d', name: 'Dark grey' },
  { id: 'tan', hex: '#c9a87c', name: 'Tan' },
  { id: 'beige', hex: '#ddd1ba', name: 'Beige' },
  { id: 'brown', hex: '#8b6f56', name: 'Brown' },
  { id: 'red', hex: '#9e2f25', name: 'Red lacquer' },
]
export const COLOR_BY_ID = Object.fromEntries(COLORS.map((c) => [c.id, c]))
