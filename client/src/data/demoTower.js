// An "official" demo build, generated in code: the top of an enemy
// tower (敌台) in the proportions of the exhibited model —
// a large brick body, a paved roof, and a two-brick-thick parapet
// with wide merlons, narrow crenels, star holes and low square holes.
// It is generated in building order, so Instructions replays it.
import { newId } from '../lib/placement.js'

const N = 24 // tower is 24 × 24 cells (480 mm)
const O = 8 // offset on the 40 × 40 baseplate
const BODY_COURSES = 8 // 8 × 30 mm = 240 mm of tower body
const MERLONS = [[0, 6], [9, 15], [18, 24]] // along each side; gaps 6–9 and 15–18 are crenels

// Lay bricks along one straight run [a, b) in running bond.
// `odd` courses start with a half brick so joints are staggered.
// `special` maps a start position to a 2-cell part (e.g. a hole brick).
function run(a, b, odd, special = {}) {
  const out = []
  let t = a
  while (t < b) {
    if (special[t]) out.push([t, 2, special[t]])
    else if (odd && t === a) out.push([t, 2, 'wall-short'])
    else if (b - t >= 4 && !special[t + 2]) out.push([t, 4, 'wall-long'])
    else if (b - t >= 2) out.push([t, 2, 'wall-short'])
    else out.push([t, 1, 'wall-closer']) // odd end: a closer fills the last cell
    t += out[out.length - 1][1]
  }
  return out
}

// One course around a square ring. `inset` 0 = outer ring, 1 = inner.
// `intervals` limits which stretches get bricks (for merlons).
function ring(out, y, odd, color, inset = 0, intervals = [[0, N]], special = {}) {
  const lo = inset, hi = N - inset
  const clip = (a, b) => intervals.map(([s, e]) => [Math.max(s, a), Math.min(e, b)]).filter(([s, e]) => e - s >= 1)
  // front and back: bricks lie along x
  for (const z of [lo, hi - 1])
    for (const [s, e] of clip(lo, hi))
      for (const [t, len, part] of run(s, e, odd, special))
        out.push({ part, x: O + t, z: O + z, y, rot: 0, color })
  // left and right: bricks lie along z, between the corners
  for (const x of [lo, hi - 1])
    for (const [s, e] of clip(lo + 1, hi - 1))
      for (const [t, len, part] of run(s, e, !odd, special))
        out.push({ part, x: O + x, z: O + t, y, rot: 1, color })
}

// Mostly grey with scattered lighter and darker bricks, like the
// printed model (a fixed pattern, so the demo is the same every time).
function tone(p) {
  let h = (p.x * 374761393 + p.y * 668265263 + p.z * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  const r = ((h ^ (h >>> 16)) >>> 0) / 4294967296
  return r < 0.1 ? 'dark' : r < 0.3 ? 'light' : 'grey'
}

export function buildDemoTower() {
  const out = []
  // 1. tower body
  for (let c = 0; c < BODY_COURSES; c++) ring(out, c * 3, c % 2 === 1, 'grey')
  // 2. paved roof — square tiles in two shades, like the model
  const top = BODY_COURSES * 3
  for (let x = 0; x < N; x += 2)
    for (let z = 0; z < N; z += 2)
      out.push({ part: 'plate-2x2', x: O + x, z: O + z, y: top, rot: 0, color: (x * 7 + z * 3) % 5 === 0 ? 'grey' : 'light' })
  // 3. parapet, two bricks thick
  let y = top + 1
  const lowHoles = { 7: 'hole-square', 16: 'hole-square' } // under the crenels, near the floor
  const starHoles = { 2: 'hole-star', 11: 'hole-star', 20: 'hole-star' } // middle of each merlon
  ring(out, y, false, 'grey', 0, [[0, N]], lowHoles); ring(out, y, true, 'grey', 1); y += 3
  ring(out, y, true, 'grey', 0); ring(out, y, false, 'grey', 1); y += 3
  // merlon courses: only where the merlons stand
  ring(out, y, false, 'grey', 0, MERLONS, starHoles); ring(out, y, true, 'grey', 1, MERLONS); y += 3
  ring(out, y, true, 'grey', 0, MERLONS); ring(out, y, false, 'grey', 1, MERLONS); y += 3
  // 4. rounded coping caps across the full parapet thickness
  for (const [s, e] of MERLONS)
    for (let t = s; t < e; t += 2) {
      out.push({ part: 'cap-2', x: O + t, z: O, y, rot: 0, color: 'light' })
      out.push({ part: 'cap-2', x: O + t, z: O + N - 2, y, rot: 0, color: 'light' })
      if (t > 0 && t < N - 2) {
        out.push({ part: 'cap-2', x: O, z: O + t, y, rot: 1, color: 'light' })
        out.push({ part: 'cap-2', x: O + N - 2, z: O + t, y, rot: 1, color: 'light' })
      }
    }
  return out.map((p) => ({ id: newId(), ...p, color: p.part.startsWith('wall') || p.part.startsWith('hole') ? tone(p) : p.color }))
}
