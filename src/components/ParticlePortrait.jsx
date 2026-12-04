import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createGlowPointsMaterial } from '../utils/glowPointsMaterial'
import { createRandom } from '../utils/seededRandom'

function easeInOutCubic(value) {
  const clamped = Math.min(1, Math.max(0, value))
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2
}

function getPointSizeScale(count) {
  if (count >= 140000) return 1.15
  if (count >= 110000) return 1.25
  if (count >= 80000) return 1.4
  return 1.55
}

function ParticlePortrait({
  portrait,
  start,
  reducedMotion = false,
  formationDuration = 4800,
}) {
  const startTimeRef = useRef(null)
  const count = portrait?.count ?? 0

  const geometry = useMemo(() => {
    const nextGeometry = new THREE.BufferGeometry()

    if (!portrait || count === 0) {
      return nextGeometry
    }

    const random = createRandom(count * 53 + 13)
    const delays = new Float32Array(count)
    const phases = new Float32Array(count)
    const sizes = new Float32Array(count)

    for (let index = 0; index < count; index += 1) {
      delays[index] = random() * 0.36
      phases[index] = random() * Math.PI * 2
      sizes[index] = 0.82 + random() * 0.55
    }

    nextGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(portrait.positions, 3),
    )
    nextGeometry.setAttribute(
      'aStart',
      new THREE.BufferAttribute(portrait.startPositions, 3),
    )
    nextGeometry.setAttribute(
      'aColor',
      new THREE.BufferAttribute(portrait.colors, 3),
    )
    nextGeometry.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1))
    nextGeometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    nextGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

    return nextGeometry
  }, [portrait, count])

  const material = useMemo(
    () =>
      createGlowPointsMaterial({
        morph: true,
        blending: THREE.NormalBlending,
        sizeScale: getPointSizeScale(count),
        pixelRatio:
          typeof window === 'undefined'
            ? 1
            : Math.min(window.devicePixelRatio || 1, 1.75),
      }),
    [count],
  )


  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((state) => {
    if (!portrait || count === 0) return

    material.uniforms.uTime.value = state.clock.elapsedTime

    if (!start) {
      material.uniforms.uOpacity.value = 0
      material.uniforms.uProgress.value = 0
      return
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.elapsedTime
    }

    const elapsed = state.clock.elapsedTime - startTimeRef.current
    const duration = reducedMotion
      ? Math.min(formationDuration / 1000, 3.4)
      : formationDuration / 1000
    const progress = easeInOutCubic(elapsed / duration)
    const fade = Math.min(1, elapsed / 0.55)

    material.uniforms.uProgress.value = progress
    material.uniforms.uOpacity.value = fade
  })

  if (!portrait || count === 0) return null

  return (
    <group>
      <points
        geometry={geometry}
        material={material}
        frustumCulled={false}
      />    </group>
  )
}

export default ParticlePortrait
