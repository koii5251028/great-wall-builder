// Draws ONE piece in 3D. Every piece type is built from simple
// three.js shapes; the catalog entry decides which one.
import { memo, useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { PART_BY_ID } from '../data/parts.js'
import { footprint } from '../lib/placement.js'

export const LEVEL = 0.5 // 1 level (10 mm) = half a cell (20 mm) in world units
const GAP = 0.04 // small gap so the joints between bricks stay visible

function holeShape(kind, w, H) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2 + GAP / 2, 0)
  s.lineTo(w / 2 - GAP / 2, 0)
  s.lineTo(w / 2 - GAP / 2, H - GAP)
  s.lineTo(-w / 2 + GAP / 2, H - GAP)
  s.closePath()
  const hole = new THREE.Path()
  const cy = H * 0.55
  if (kind === 'slot') {
    const hw = w * 0.32, hh = H * 0.12
    hole.moveTo(-hw, cy - hh); hole.lineTo(hw, cy - hh); hole.lineTo(hw, cy + hh); hole.lineTo(-hw, cy + hh)
  } else if (kind === 'square') {
    const r = Math.min(w, H) * 0.22
    hole.moveTo(-r, cy - r); hole.lineTo(r, cy - r); hole.lineTo(r, cy + r); hole.lineTo(-r, cy + r)
  } else {
    // five-pointed star
    const R = Math.min(w, H) * 0.28, r = R * 0.45
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5
      const rad = i % 2 === 0 ? R : r
      const px = Math.cos(a) * rad, py = cy + Math.sin(a) * rad
      i === 0 ? hole.moveTo(px, py) : hole.lineTo(px, py)
    }
  }
  hole.closePath()
  s.holes.push(hole)
  return s
}

// All studs of one brick merged into a single geometry (one draw call
// per brick instead of one per stud), cached by brick size.
const studCache = new Map()
function studGeometry(w, d, top) {
  const key = `${w}x${d}@${top}`
  if (!studCache.has(key)) {
    const parts = []
    for (let i = 0; i < w; i++)
      for (let j = 0; j < d; j++) {
        const g = new THREE.CylinderGeometry(0.28, 0.28, 0.2, 16)
        g.translate(i + 0.5 - w / 2, top + 0.1, j + 0.5 - d / 2)
        parts.push(g)
      }
    studCache.set(key, mergeGeometries(parts))
  }
  return studCache.get(key)
}

function Brick({ placement, color, ghost = false, valid = true, onPieceMove, onPieceClick, raycast }) {
  const events = ghost
    ? { raycast }
    : { onPointerMove: onPieceMove, onClick: (e) => onPieceClick(e, placement) }
  const part = PART_BY_ID[placement.part]
  const { w, d, h } = part.size // un-rotated size; the group rotates it
  const f = footprint(placement.part, placement.rot)
  const H = h * LEVEL

  const holeGeo = useMemo(() => {
    if (part.shape !== 'hole') return null
    const g = new THREE.ExtrudeGeometry(holeShape(part.hole, w, H), { depth: d - GAP, bevelEnabled: false })
    g.translate(0, 0, -(d - GAP) / 2)
    return g
  }, [part, w, d, H])

  const material = ghost ? (
    <meshStandardMaterial color={valid ? '#3fae5a' : '#d64545'} transparent opacity={0.5} depthWrite={false} />
  ) : (
    <meshStandardMaterial color={color} roughness={0.85} />
  )

  // position = centre of the footprint, resting on its level
  const position = [placement.x + f.w / 2, placement.y * LEVEL, placement.z + f.d / 2]

  let body
  if (part.shape === 'box') {
    body = (
      <mesh position={[0, H / 2, 0]} castShadow receiveShadow {...events}>
        <boxGeometry args={[w - GAP, H - GAP, d - GAP]} />
        {material}
      </mesh>
    )
  } else if (part.shape === 'hole') {
    body = (
      <mesh geometry={holeGeo} castShadow receiveShadow {...events}>
        {material}
      </mesh>
    )
  } else if (part.shape === 'cap') {
    // flat base + half-cylinder on top (rounded coping)
    body = (
      <group>
        <mesh position={[0, LEVEL / 2, 0]} castShadow receiveShadow {...events}>
          <boxGeometry args={[w - GAP, LEVEL - GAP / 2, d - GAP]} />
          {material}
        </mesh>
        <mesh position={[0, LEVEL - GAP / 2, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, (d - GAP) / 1]} castShadow {...events}>
          <cylinderGeometry args={[LEVEL, LEVEL, w - GAP, 24, 1, false, 0, Math.PI]} />
          {material}
        </mesh>
      </group>
    )
  } else if (part.shape === 'spout') {
    // small block with a trough sticking out of its +z face
    body = (
      <group>
        <mesh position={[0, LEVEL / 2, 0]} castShadow receiveShadow {...events}>
          <boxGeometry args={[w - GAP, LEVEL - GAP, d - GAP]} />
          {material}
        </mesh>
        <mesh position={[0, LEVEL * 0.6, d / 2 + 0.35]} castShadow {...events}>
          <boxGeometry args={[0.45, 0.16, 0.8]} />
          {material}
        </mesh>
      </group>
    )
  }

  return (
    <group position={position} rotation={[0, -placement.rot * (Math.PI / 2), 0]}>
      {body}
      {part.studs && !ghost && (
        <mesh geometry={studGeometry(w, d, H - GAP / 2)} castShadow {...events}>
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
      )}
    </group>
  )
}

// memo: a brick only re-renders when its own props change,
// not every time the mouse moves over the scene.
export default memo(Brick)
