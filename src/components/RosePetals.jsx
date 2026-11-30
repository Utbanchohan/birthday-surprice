import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createRandom } from '../utils/seededRandom'

const petalPalette = ['#ff9dbb', '#e86b8f', '#d95b7c', '#f3c6a5']

function createPetalGeometry() {
  const shape = new THREE.Shape()

  shape.moveTo(0, -0.26)
  shape.bezierCurveTo(0.2, -0.08, 0.22, 0.12, 0, 0.3)
  shape.bezierCurveTo(-0.22, 0.12, -0.2, -0.08, 0, -0.26)

  return new THREE.ShapeGeometry(shape, 12)
}

function RosePetals({ count = 30, fading = false, reducedMotion = false }) {
  const meshRef = useRef(null)
  const materialRef = useRef(null)
  const dummyRef = useRef(new THREE.Object3D())

  const geometry = useMemo(() => createPetalGeometry(), [])

  const petals = useMemo(() => {
    const random = createRandom(count * 53 + 9)

    return Array.from({ length: count }, () => ({
      x: (random() - 0.5) * 7.5,
      y: (random() - 0.5) * 7.5,
      z: (random() - 0.5) * 4,
      speed: 0.12 + random() * 0.26,
      drift: 0.08 + random() * 0.16,
      rotX: random() * Math.PI * 2,
      rotY: random() * Math.PI * 2,
      rotZ: random() * Math.PI * 2,
      spin: (random() - 0.5) * 0.9,
      scale: 0.35 + random() * 0.36,
      sway: random() * Math.PI * 2,
    }))
  }, [count])

  useEffect(() => () => geometry.dispose(), [geometry])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return

    const color = new THREE.Color()

    petals.forEach((petal, index) => {
      dummyRef.current.position.set(petal.x, petal.y, petal.z)
      dummyRef.current.rotation.set(petal.rotX, petal.rotY, petal.rotZ)
      dummyRef.current.scale.setScalar(petal.scale)
      dummyRef.current.updateMatrix()
      mesh.setMatrixAt(index, dummyRef.current.matrix)

      color.set(petalPalette[index % petalPalette.length])
      mesh.setColorAt(index, color)
    })

    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [petals])

  useFrame((state, delta) => {
    const mesh = meshRef.current
    const material = materialRef.current
    if (!mesh || !material) return

    const elapsed = state.clock.elapsedTime
    const motion = reducedMotion ? 0 : 1

    petals.forEach((petal, index) => {
      petal.y -= petal.speed * delta * motion
      petal.x +=
        Math.sin(elapsed * 0.35 + petal.sway) * petal.drift * delta * motion
      petal.rotX += petal.spin * delta * motion
      petal.rotY += petal.spin * 0.6 * delta * motion
      petal.rotZ += petal.spin * 0.4 * delta * motion

      if (petal.y < -3.7) {
        petal.y = 3.7
        petal.x = (Math.random() - 0.5) * 7.5
        petal.z = (Math.random() - 0.5) * 4
      }

      dummyRef.current.position.set(petal.x, petal.y, petal.z)
      dummyRef.current.rotation.set(petal.rotX, petal.rotY, petal.rotZ)
      dummyRef.current.scale.setScalar(petal.scale)
      dummyRef.current.updateMatrix()
      mesh.setMatrixAt(index, dummyRef.current.matrix)
    })

    mesh.instanceMatrix.needsUpdate = true
    material.opacity = THREE.MathUtils.damp(
      material.opacity,
      fading ? 0 : 0.82,
      1.5,
      delta,
    )
  })

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, count]}
      frustumCulled={false}
    >
      <meshStandardMaterial
        ref={materialRef}
        color="#ffffff"
        roughness={0.55}
        metalness={0.05}
        emissive="#6d1732"
        emissiveIntensity={0.3}
        side={THREE.DoubleSide}
        transparent
        opacity={0.82}
      />
    </instancedMesh>
  )
}

export default RosePetals
