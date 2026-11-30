import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Float } from '@react-three/drei/core/Float.js'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import CameraRig from './CameraRig'
import GlowSprite from './GlowSprite'
import GoldenParticles from './GoldenParticles'
import HeartMesh from './HeartMesh'
import HeartParticles from './HeartParticles'
import RosePetals from './RosePetals'

function CinematicScene({
  mode = 'intro',
  stage = 'idle',
  fading = false,
  active = true,
  className = '',
}) {
  const reducedMotion = usePrefersReducedMotion()
  const bursting = stage === 'burst' || stage === 'leaving'
  const glowing = stage === 'glow' || bursting

  return (
    <div className={`cinematic-scene ${className}`.trim()} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={active ? 'always' : 'demand'}
        camera={{ position: [0, 0, 7], fov: 42 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        fallback={<div className="scene-fallback" />}
      >
        <Suspense fallback={null}>
          <CameraRig
            mode={mode}
            stage={stage}
            reducedMotion={reducedMotion}
          />

          <ambientLight intensity={0.55} />
          <directionalLight
            position={[4, 6, 5]}
            intensity={2.6}
            color="#ffe3ec"
          />
          <pointLight
            position={[-4, -2, 4]}
            intensity={9}
            color="#ff2d75"
            distance={14}
          />
          <pointLight
            position={[4, -3, -3]}
            intensity={6}
            color="#8b5cf6"
            distance={12}
          />
          <pointLight
            position={[0, 4, 3]}
            intensity={5}
            color="#f0c99a"
            distance={12}
          />

          <group position={[0, mode === 'finale' ? 0.16 : -0.35, 0]}>
            <GlowSprite
              intensity={glowing ? 1.2 : mode === 'finale' ? 0.8 : 0.6}
              reducedMotion={reducedMotion}
            />

            <Float
              speed={reducedMotion ? 0 : 1.1}
              rotationIntensity={reducedMotion ? 0 : 0.28}
              floatIntensity={reducedMotion ? 0 : 0.7}
            >
              <HeartMesh
                glowing={glowing}
                visible={!bursting}
                mode={mode}
                reducedMotion={reducedMotion}
                position={[0, 0.08, 0]}
              />
            </Float>

            <HeartParticles
              count={mode === 'intro' ? 520 : 300}
              burst={bursting}
              reducedMotion={reducedMotion}
            />

            <mesh position={[0, 0, -1.8]}>
              <torusGeometry args={[2.55, 0.005, 10, 160]} />
              <meshBasicMaterial
                color="#ff9dbb"
                transparent
                opacity={0.24}
                depthWrite={false}
              />
            </mesh>
          </group>

          <GoldenParticles
            count={mode === 'intro' ? 150 : 120}
            fading={fading}
            reducedMotion={reducedMotion}
          />
          <RosePetals
            count={mode === 'intro' ? 26 : 28}
            fading={fading}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}

export default CinematicScene
