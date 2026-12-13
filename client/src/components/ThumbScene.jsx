// Renders ONE part on a transparent background. Only used to generate the
// palette thumbnails in public/parts/ (open /?thumb=<part id>).
import { Canvas } from '@react-three/fiber'
import Brick, { LEVEL } from './Brick.jsx'
import { PART_BY_ID } from '../data/parts.js'

export default function ThumbScene({ partId }) {
  const { w, d, h } = PART_BY_ID[partId].size
  const span = Math.max(w, d, h * LEVEL)
  return (
    <Canvas
      gl={{ preserveDrawingBuffer: true, alpha: true }}
      style={{ width: 256, height: 256, position: 'fixed', inset: 0, zIndex: 9 }}
      orthographic
      camera={{ position: [10, 8, 12], zoom: 190 / (span + 0.6), near: 0.1, far: 100 }}
      onCreated={({ camera, gl }) => {
        gl.setClearColor(0x000000, 0)
        camera.lookAt(0, (h * LEVEL) / 2, 0)
      }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 10, 6]} intensity={1.6} />
      <Brick placement={{ part: partId, x: -w / 2, z: -d / 2, y: 0, rot: 0 }} color="#9aa0a5" />
    </Canvas>
  )
}
