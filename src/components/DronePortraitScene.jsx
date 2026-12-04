import { useEffect, useLayoutEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import DroneGreeting from './DroneGreeting'
import Fireworks from './Fireworks'
import ParticlePortrait from './ParticlePortrait'

function PortraitCamera({ worldWidth, worldHeight }) {
  const { camera, size } = useThree()

  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height)
    const viewHeight = Math.max(
      worldHeight / 0.60,
      worldWidth / Math.max(0.01, 0.76 * aspect),
      5,
    )
    const viewWidth = viewHeight * aspect

    camera.left = -viewWidth / 2
    camera.right = viewWidth / 2
    camera.top = viewHeight / 2
    camera.bottom = -viewHeight / 2
    camera.zoom = 1
    camera.near = 0.1
    camera.far = 100
    camera.position.set(0, 0, 10)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera, size, worldWidth, worldHeight])

  return null
}

function DronePortraitScene({
  portrait,
  start,
  active,
  recipientName,
  formationDuration = 4800,
  portraitOffsetY = 0,
}) {
  const reducedMotion = usePrefersReducedMotion()
  const [showFireworks, setShowFireworks] = useState(false)
  const [showGreeting, setShowGreeting] = useState(false)

  useEffect(() => {
    if (!start) return undefined

    const duration = reducedMotion
      ? Math.min(formationDuration, 3400)
      : formationDuration

    const fireworksTimer = setTimeout(
      () => setShowFireworks(true),
      duration + 700,
    )
    const greetingLead = reducedMotion ? 1000 : 1500
    const greetingTimer = setTimeout(
      () => setShowGreeting(true),
      Math.max(0, duration - greetingLead),
    )

    return () => {
      clearTimeout(fireworksTimer)
      clearTimeout(greetingTimer)
    }
  }, [start, reducedMotion, formationDuration])

  const worldWidth = portrait?.worldWidth ?? 3
  const worldHeight = portrait?.worldHeight ?? 4

  return (
    <div className="drone-portrait-scene" aria-hidden="true">
      <Canvas
        orthographic
        flat
        dpr={[1, 1.75]}
        frameloop={active ? 'always' : 'demand'}
        camera={{ position: [0, 0, 10], near: 0.1, far: 100, zoom: 1 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        fallback={
          <div className="portrait-scene-error">
            This portrait requires WebGL, which is unavailable in this
            browser.
          </div>
        }
      >
        <PortraitCamera worldWidth={worldWidth} worldHeight={worldHeight} />

        <group position={[0, portraitOffsetY, 0]}>
          <ParticlePortrait
            portrait={portrait}
            start={start}
            reducedMotion={reducedMotion}
            formationDuration={formationDuration}
          />
        </group>

        <DroneGreeting
          portrait={portrait}
          name={recipientName}
          active={showGreeting}
          reducedMotion={reducedMotion}
        />

        <Fireworks
          worldWidth={worldWidth}
          worldHeight={worldHeight}
          start={showFireworks}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  )
}

export default DronePortraitScene
