import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createRandom } from '../utils/seededRandom'

const palette = ['#f4d3a1', '#ffb2c8', '#ffe6b8', '#ff8fb0']

function GoldenParticles({ count = 150, fading = false, reducedMotion = false }) {
  const pointsRef = useRef(null)
  const materialRef = useRef(null)

  const data = useMemo(() => {
    const random = createRandom(count * 31 + 7)
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    const sways = new Float32Array(count)
    const color = new THREE.Color()

    for (let index = 0; index < count; index += 1) {
      const offset = index * 3
      positions[offset] = (random() - 0.5) * 9
      positions[offset + 1] = (random() - 0.5) * 7
      positions[offset + 2] = (random() - 0.5) * 5 - 0.5

      color.set(palette[index % palette.length])
      color.multiplyScalar(0.7 + random() * 0.5)
      colors[offset] = color.r
      colors[offset + 1] = color.g
      colors[offset + 2] = color.b

      speeds[index] = 0.04 + random() * 0.13
      sways[index] = 0.12 + random() * 0.4
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    return { geometry, positions, speeds, sways }
  }, [count])

  useEffect(() => () => data.geometry.dispose(), [data])

  useFrame((state, delta) => {
    const material = materialRef.current
    if (!material) return

    const elapsed = state.clock.elapsedTime
    const motion = reducedMotion ? 0 : 1
    const positions = data.positions

    for (let index = 0; index < count; index += 1) {
      const offset = index * 3
      positions[offset + 1] += data.speeds[index] * delta * motion
      positions[offset] +=
        Math.sin(elapsed * 0.28 + index * 0.9) *
        data.sways[index] *
        delta *
        0.25 *
        motion

      if (positions[offset + 1] > 3.7) {
        positions[offset + 1] = -3.7
        positions[offset] = (Math.random() - 0.5) * 9
      }
    }

    data.geometry.attributes.position.needsUpdate = true

    material.opacity = THREE.MathUtils.damp(
      material.opacity,
      fading ? 0 : 0.72,
      1.4,
      delta,
    )
  })

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <primitive attach="geometry" object={data.geometry} />
      <pointsMaterial
        ref={materialRef}
        vertexColors
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export default GoldenParticles
