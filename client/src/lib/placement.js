// ─────────────────────────────────────────────────────────────
// Placement rules — plain functions, no React or 3D code here.
//
// A build is just an ordered list of placements:
//   { id, part, x, z, y, rot, color }
//   x, z = grid cell of the piece's corner (min x, min z)
//   y    = level the piece sits on (0 = baseplate)
//   rot  = 0..3 quarter turns around the vertical axis
// The ORDER of the list is the building order — which is what
// lets us replay any build as step-by-step instructions later.
// ─────────────────────────────────────────────────────────────
import { PART_BY_ID } from '../data/parts.js'

export const BASE_SIZE = 40 // baseplate is 40 × 40 cells (800 mm)

// Footprint after rotation: a quarter turn swaps width and depth.
export function footprint(partId, rot) {
  const { w, d, h } = PART_BY_ID[partId].size
  return rot % 2 === 0 ? { w, d, h } : { w: d, d: w, h }
}

function overlaps(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.z < b.z + b.d && b.z < a.z + a.d
}

// "Height map" rule: a new piece drops onto the highest top surface
// under its footprint, like a real brick resting on what's below it.
export function restingLevel(placements, x, z, w, d) {
  let level = 0
  for (const p of placements) {
    const f = footprint(p.part, p.rot)
    if (overlaps({ x, z, w, d }, { x: p.x, z: p.z, w: f.w, d: f.d })) {
      level = Math.max(level, p.y + f.h)
    }
  }
  return level
}

export function insideBase(x, z, w, d) {
  return x >= 0 && z >= 0 && x + w <= BASE_SIZE && z + d <= BASE_SIZE
}

// Given the cell under the mouse, work out where the piece would go.
export function planPlacement(placements, partId, rot, cellX, cellZ) {
  const { w, d, h } = footprint(partId, rot)
  // centre the piece on the hovered cell
  const x = cellX - Math.floor((w - 1) / 2)
  const z = cellZ - Math.floor((d - 1) / 2)
  const y = restingLevel(placements, x, z, w, d)
  return { x, z, y, w, d, h, valid: insideBase(x, z, w, d) && y + h <= 60 }
}

let counter = 0
export function newId() {
  counter += 1
  return `${Date.now().toString(36)}-${counter}`
}
