// The 3D view: baseplate, placed pieces, and the "ghost" preview
// that follows the mouse. All game rules live in lib/placement.js;
// this file only turns mouse positions into grid cells.
import { useCallback, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Brick from './Brick.jsx'
import { BASE_SIZE, planPlacement } from '../lib/placement.js'
import { COLOR_BY_ID } from '../data/parts.js'

const FADED = '#d9d6cf' // earlier steps in the instructions

// Mouse hit → grid cell. We nudge the hit point slightly along the
// surface normal: clicking the TOP of a brick lands on that brick's
// cell, clicking its SIDE lands in the neighbouring cell.
function cellFromEvent(e) {
  const n = e.face.normal.clone().transformDirection(e.object.matrixWorld)
  const p = e.point.clone().addScaledVector(n, 0.05)
  return { cx: Math.floor(p.x), cz: Math.floor(p.z) }
}

export default function Scene({ placements, visibleCount, fadeBefore, mode, selectedPart, rot, color, onPlace, onErase }) {
  const [hover, setHover] = useState(null)
  const shown = visibleCount == null ? placements : placements.slice(0, visibleCount)
  const replaying = visibleCount != null

  const plan =
    hover && mode === 'build' && !replaying
      ? planPlacement(placements, selectedPart, rot, hover.cx, hover.cz)
      : null

  // The handlers read the latest values from a ref, so the functions
  // themselves never change — that lets memoised bricks skip re-renders.
  const latest = useRef()
  latest.current = { mode, plan, replaying, onPlace, onErase }
  const handleMove = useCallback((e) => {
    e.stopPropagation()
    const c = cellFromEvent(e)
    setHover((h) => (h && h.cx === c.cx && h.cz === c.cz ? h : c))
  }, [])
  const handleClick = useCallback((e, placement) => {
    e.stopPropagation()
    const { mode, plan, replaying, onPlace, onErase } = latest.current
    if (e.delta > 4 || replaying) return // it was a camera drag, not a click
    if (mode === 'erase' && placement) onErase(placement.id)
    if (mode === 'build' && plan?.valid) onPlace(plan)
  }, [])

  return (
    <Canvas shadows camera={{ position: [BASE_SIZE * 1.55, BASE_SIZE * 1.0, BASE_SIZE * 1.7], fov: 38 }}>
      <color attach="background" args={['#ffffff']} />
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[BASE_SIZE / 2 + 25, 45, BASE_SIZE / 2 + 15]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
      />

      {/* baseplate */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[BASE_SIZE / 2, 0, BASE_SIZE / 2]}
        receiveShadow
        onPointerMove={handleMove}
        onPointerOut={() => setHover(null)}
        onClick={(e) => handleClick(e, null)}
      >
        <planeGeometry args={[BASE_SIZE, BASE_SIZE]} />
        <meshStandardMaterial color="#2e3033" />
      </mesh>
      <gridHelper args={[BASE_SIZE, BASE_SIZE, '#45484c', '#3e4144']} position={[BASE_SIZE / 2, 0.005, BASE_SIZE / 2]} />

      {shown.map((p, i) => (
        <Brick
          key={p.id}
          placement={p}
          color={fadeBefore != null && i < fadeBefore ? FADED : COLOR_BY_ID[p.color].hex}
          onPieceMove={handleMove}
          onPieceClick={handleClick}
        />
      ))}

      {plan && (
        <Brick placement={{ part: selectedPart, rot, x: plan.x, z: plan.z, y: plan.y, color }} ghost valid={plan.valid} raycast={() => null} />
      )}

      <OrbitControls target={[BASE_SIZE / 2, 6, BASE_SIZE / 2]} maxPolarAngle={Math.PI / 2.05} makeDefault />
    </Canvas>
  )
}
