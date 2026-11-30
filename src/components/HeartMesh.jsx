import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createHeartGeometry } from '../utils/heartGeometry'

function HeartMesh({
  glowing = false,
  visible = true,
  mode = 'intro',
  reducedMotion = false,
  ...props
}) {
  const groupRef = useRef(null)
  const materialRef = useRef(null)

  const geometry = useMemo(() => createHeartGeometry(0.13), [])

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state, delta) => {
    const group = groupRef.current
    const material = materialRef.current
    if (!group || !material) return

    const elapsed = state.clock.elapsedTime
    const motion = reducedMotion ? 0 : 1

    const baseEmissive = mode === 'finale' ? 0.75 : 0.45
    const targetEmissive = glowing ? 2.4 : baseEmissive
    const finaleGlow = mode === 'finale' ? Math.sin(elapsed * 0.8) * 0.2 : 0

    material.emissiveIntensity = THREE.MathUtils.damp(
      material.emissiveIntensity,
      targetEmissive + finaleGlow,
      3,
      delta,
    )

    const targetScale = glowing ? 1.14 : 1
    const pulse = reducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.022
    group.scale.setScalar(
      THREE.MathUtils.damp(group.scale.x, targetScale * (1 + pulse), 4, delta),
    )

    const targetRotationY =
      0.38 +
      Math.sin(elapsed * 0.65) * 0.22 * motion +
      state.pointer.x * 0.26 * motion
    const targetRotationX =
      -0.04 + Math.sin(elapsed * 0.8) * 0.045 * motion - state.pointer.y * 0.14 * motion

    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      targetRotationY,
      3,
      delta,
    )
    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      targetRotationX,
      3,
      delta,
    )
  })

  return (
    <group ref={groupRef} visible={visible} {...props}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          ref={materialRef}
          color="#e73465"
          roughness={0.24}
          metalness={0.3}
          clearcoat={0.85}
          clearcoatRoughness={0.18}
          emissive="#a30f3a"
          emissiveIntensity={0.35}
        />
      </mesh>

      <mesh geometry={geometry} scale={1.035}>
        <meshBasicMaterial
          color="#ff80a4"
          transparent
          opacity={0.055}
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  )
}

export default HeartMesh
