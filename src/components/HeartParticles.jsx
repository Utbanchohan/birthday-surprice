import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createHeartGeometry } from '../utils/heartGeometry'
import { createRandom } from '../utils/seededRandom'

function HeartParticles({ count = 500, burst = false, reducedMotion = false }) {
  const pointsRef = useRef(null)
  const materialRef = useRef(null)
  const burstStartRef = useRef(null)

  const data = useMemo(() => {
    const random = createRandom(count * 17 + 3)
    const source = createHeartGeometry(0.13)
    const sourcePosition = source.attributes.position
    const base = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const phases = new Float32Array(count)
    const sample = new THREE.Vector3()

    for (let index = 0; index < count; index += 1) {
      const vertexIndex = Math.floor(random() * sourcePosition.count)
      sample.fromBufferAttribute(sourcePosition, vertexIndex)

      const offset = index * 3
      base[offset] = sample.x + (random() - 0.5) * 0.06
      base[offset + 1] = sample.y + (random() - 0.5) * 0.06
      base[offset + 2] = sample.z + (random() - 0.5) * 0.12

      const velocity = new THREE.Vector3(
        base[offset] + (random() - 0.5) * 0.35,
        base[offset + 1] + (random() - 0.5) * 0.35,
        (random() - 0.5) * 1.2,
      )
        .normalize()
        .multiplyScalar(0.55 + random() * 2.4)

      velocities[offset] = velocity.x
      velocities[offset + 1] = velocity.y
      velocities[offset + 2] = velocity.z
      phases[index] = random() * Math.PI * 2
    }

    source.dispose()

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(base.slice(), 3),
    )

    return { geometry, base, velocities, phases }
  }, [count])

  useEffect(() => () => data.geometry.dispose(), [data])

  useFrame((state, delta) => {
    const points = pointsRef.current
    const material = materialRef.current
    if (!points || !material) return

    const elapsed = state.clock.elapsedTime
    const positions = points.geometry.attributes.position.array

    if (burst) {
      if (burstStartRef.current === null) {
        burstStartRef.current = elapsed
      }

      const burstElapsed = elapsed - burstStartRef.current
      const expansion = 0.6 + burstElapsed * 0.9

      for (let index = 0; index < count; index += 1) {
        const offset = index * 3
        positions[offset] += data.velocities[offset] * delta * expansion
        positions[offset + 1] +=
          data.velocities[offset + 1] * delta * expansion
        positions[offset + 2] +=
          data.velocities[offset + 2] * delta * expansion
      }

      material.opacity = THREE.MathUtils.damp(
        material.opacity,
        Math.max(0, 1 - burstElapsed / 1.7),
        3,
        delta,
      )
    } else {
      burstStartRef.current = null
      const amplitude = reducedMotion ? 0 : 0.035

      for (let index = 0; index < count; index += 1) {
        const offset = index * 3
        const phase = data.phases[index]

        positions[offset] =
          data.base[offset] + Math.sin(elapsed * 0.8 + phase) * amplitude
        positions[offset + 1] =
          data.base[offset + 1] + Math.cos(elapsed * 0.7 + phase) * amplitude
        positions[offset + 2] =
          data.base[offset + 2] + Math.sin(elapsed * 0.6 + phase) * amplitude
      }

      material.opacity = THREE.MathUtils.damp(
        material.opacity,
        0.78,
        3,
        delta,
      )
    }

    points.geometry.attributes.position.needsUpdate = true
    material.size = THREE.MathUtils.damp(
      material.size,
      burst ? 0.075 : 0.052,
      2,
      delta,
    )
  })

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <primitive attach="geometry" object={data.geometry} />
      <pointsMaterial
        ref={materialRef}
        color="#ffc4d6"
        size={0.052}
        sizeAttenuation
        transparent
        opacity={0.78}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export default HeartParticles
