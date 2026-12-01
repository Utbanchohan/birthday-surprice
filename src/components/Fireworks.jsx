import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createGlowPointsMaterial } from '../utils/glowPointsMaterial'
import { createRandom } from '../utils/seededRandom'

const PARTICLE_COUNT = 150
const LOOP_DURATION = 3.8
const BURST_LIFE = 2.25
const GRAVITY = 0.9

function FireworkBurst({ setting, active, reducedMotion }) {
  const pointsRef = useRef(null)
  const startTimeRef = useRef(null)

  const data = useMemo(() => {
    const random = createRandom(setting.seed * 101 + PARTICLE_COUNT)
    const velocities = new Float32Array(PARTICLE_COUNT * 3)
    const colors = new Float32Array(PARTICLE_COUNT * 3)
    const phases = new Float32Array(PARTICLE_COUNT)
    const sizes = new Float32Array(PARTICLE_COUNT)
    const color = new THREE.Color()
    const startColor = new THREE.Color(setting.colorStart)
    const endColor = new THREE.Color(setting.colorEnd)

    for (let index = 0; index < PARTICLE_COUNT; index += 1) {
      const offset = index * 3
      const angle = random() * Math.PI * 2
      const elevation = (random() - 0.25) * Math.PI * 0.55
      const speed = 0.55 + random() * 1.05

      velocities[offset] = Math.cos(angle) * Math.cos(elevation) * speed
      velocities[offset + 1] = Math.sin(elevation) * speed + 0.2
      velocities[offset + 2] = 0

      color.copy(startColor).lerp(endColor, random())
      color.multiplyScalar(0.8 + random() * 0.4)
      colors[offset] = color.r
      colors[offset + 1] = color.g
      colors[offset + 2] = color.b

      phases[index] = random() * Math.PI * 2
      sizes[index] = 1 + random() * 1.3
    }

    return { velocities, colors, phases, sizes }
  }, [setting])

  const geometry = useMemo(() => {
    const nextGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(PARTICLE_COUNT * 3)

    nextGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3),
    )
    nextGeometry.setAttribute(
      'aColor',
      new THREE.BufferAttribute(data.colors, 3),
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
        sizeScale: 3.2,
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
    const points = pointsRef.current
    if (!points) return

    material.uniforms.uTime.value = state.clock.elapsedTime

    if (!active) {
      points.visible = false
      material.uniforms.uOpacity.value = 0
      return
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.elapsedTime
    }

    const elapsed =
      state.clock.elapsedTime - startTimeRef.current - setting.delay
    const motion = reducedMotion ? 0.35 : 1

    if (elapsed < 0) {
      points.visible = false
      material.uniforms.uOpacity.value = 0
      return
    }

    const age = (elapsed % LOOP_DURATION) * motion

    if (age > BURST_LIFE) {
      points.visible = false
      material.uniforms.uOpacity.value = 0
      return
    }

    points.visible = true

    const positionAttribute = geometry.attributes.position
    const positions = positionAttribute.array
    const [originX, originY] = setting.origin

    for (let index = 0; index < PARTICLE_COUNT; index += 1) {
      const offset = index * 3
      positions[offset] =
        originX + data.velocities[offset] * age * (1 - age * 0.18)
      positions[offset + 1] =
        originY +
        data.velocities[offset + 1] * age -
        0.5 * GRAVITY * age * age
      positions[offset + 2] = 0
    }

    positionAttribute.needsUpdate = true
    material.uniforms.uOpacity.value = Math.pow(1 - age / BURST_LIFE, 1.5)
  })

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      visible={false}
    />
  )
}

function Fireworks({ worldWidth, worldHeight, start, reducedMotion = false }) {
  const bursts = useMemo(() => {
    const outerX = worldWidth / 2 + 0.4
    const sideY = worldHeight * 0.14

    return [
      {
        origin: [-outerX, sideY],
        delay: 0,
        colorStart: '#ffd6a4',
        colorEnd: '#ff9dbb',
        seed: 11,
      },
      {
        origin: [outerX, -sideY],
        delay: 0.85,
        colorStart: '#f7c8a0',
        colorEnd: '#ffb4c8',
        seed: 29,
      },
      {
        origin: [-outerX, -sideY * 0.9],
        delay: 1.7,
        colorStart: '#ffe0b0',
        colorEnd: '#ff7d9d',
        seed: 47,
      },
      {
        origin: [outerX, sideY * 0.85],
        delay: 2.55,
        colorStart: '#ffd1a8',
        colorEnd: '#ffa7be',
        seed: 71,
      },
    ]
  }, [worldWidth, worldHeight])

  return (
    <group>
      {bursts.map((setting) => (
        <FireworkBurst
          key={setting.seed}
          setting={setting}
          active={start}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  )
}

export default Fireworks
