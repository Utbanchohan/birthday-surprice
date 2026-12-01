import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createDotTextLayout } from '../utils/dotText'
import { createGlowPointsMaterial } from '../utils/glowPointsMaterial'
import { createRandom } from '../utils/seededRandom'

function easeInOutCubic(value) {
  const clamped = Math.min(1, Math.max(0, value))
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2
}

function DroneGreeting({ portrait, name, active, reducedMotion = false }) {
  const startTimeRef = useRef(null)

  const data = useMemo(() => {
    if (!portrait || !name) return null

    const layout = createDotTextLayout(name, {
      maxWidth: portrait.worldWidth * 0.94,
      maxHeight: portrait.worldHeight * 0.28,
    })

    if (layout.count === 0) return null

    const random = createRandom(layout.count * 29 + 11)
    const starts = new Float32Array(layout.count * 3)
    const colors = new Float32Array(layout.count * 3)
    const delays = new Float32Array(layout.count)
    const phases = new Float32Array(layout.count)
    const sizes = new Float32Array(layout.count)

    for (let index = 0; index < layout.count; index += 1) {
      const offset = index * 3
      const x = layout.positions[offset]
      const normalizedX =
        layout.worldWidth > 0 ? x / (layout.worldWidth / 2) : 0

      starts[offset] = (random() - 0.5) * layout.worldWidth * 1.2
      starts[offset + 1] = -portrait.worldHeight * 0.5 - 2.5 - random() * 2
      starts[offset + 2] = (random() - 0.5) * 0.3

      const warm = Math.min(1, Math.max(0, (normalizedX + 1) / 2))
      const brightness = 0.92 + random() * 0.08

      colors[offset] = (0.72 + warm * 0.28) * brightness
      colors[offset + 1] = (0.52 + warm * 0.4) * brightness
      colors[offset + 2] = (0.32 + warm * 0.42) * brightness

      delays[index] = random() * 0.3
      phases[index] = random() * Math.PI * 2
      sizes[index] = 0.9 + random() * 0.7
    }

    return {
      layout,
      starts,
      colors,
      delays,
      phases,
      sizes,
    }
  }, [portrait, name])

  const geometry = useMemo(() => {
    const nextGeometry = new THREE.BufferGeometry()

    if (!data) return nextGeometry

    nextGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(data.layout.positions, 3),
    )
    nextGeometry.setAttribute(
      'aStart',
      new THREE.BufferAttribute(data.starts, 3),
    )
    nextGeometry.setAttribute(
      'aColor',
      new THREE.BufferAttribute(data.colors, 3),
    )
    nextGeometry.setAttribute(
      'aDelay',
      new THREE.BufferAttribute(data.delays, 1),
    )
    nextGeometry.setAttribute(
      'aPhase',
      new THREE.BufferAttribute(data.phases, 1),
    )
    nextGeometry.setAttribute(
      'aSize',
      new THREE.BufferAttribute(data.sizes, 1),
    )

    return nextGeometry
  }, [data])

  const material = useMemo(
    () =>
      createGlowPointsMaterial({
        morph: true,
        blending: THREE.AdditiveBlending,
        sizeScale: 1.75,
        pixelRatio:
          typeof window === 'undefined'
            ? 1
            : Math.min(window.devicePixelRatio || 1, 1.75),
      }),
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((state) => {
    if (!data) return

    material.uniforms.uTime.value = state.clock.elapsedTime

    if (!active) {
      material.uniforms.uOpacity.value = 0
      material.uniforms.uProgress.value = 0
      startTimeRef.current = null
      return
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.elapsedTime
    }

    const elapsed = state.clock.elapsedTime - startTimeRef.current
    const duration = reducedMotion ? 1 : 1.5
    const progress = easeInOutCubic(elapsed / duration)
    const fade = Math.min(1, elapsed / 0.45)

    material.uniforms.uProgress.value = progress
    material.uniforms.uOpacity.value = fade
  })

  if (!data) return null

  return (
    <group
      position={[
        0,
        -portrait.worldHeight * 0.5 - portrait.worldHeight * 0.115,
        0.22,
      ]}
    >
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}

export default DroneGreeting
