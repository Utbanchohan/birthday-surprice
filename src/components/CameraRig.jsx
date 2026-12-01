import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function CameraRig({ mode = 'intro', stage = 'idle', reducedMotion = false }) {
  const tiltRef = useRef({ x: 0, y: 0 })
  const pointerRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const handlePointer = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return

      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointerRef.current.y = -((event.clientY / window.innerHeight) * 2 - 1)
    }

    window.addEventListener('pointermove', handlePointer, { passive: true })
    return () => window.removeEventListener('pointermove', handlePointer)
  }, [])

  useEffect(() => {
    if (!('DeviceOrientationEvent' in window)) return

    const DeviceOrientation = window.DeviceOrientationEvent
    if (typeof DeviceOrientation?.requestPermission === 'function') return

    const handleOrientation = (event) => {
      const gamma = Number.isFinite(event.gamma) ? event.gamma : 0
      const beta = Number.isFinite(event.beta) ? event.beta : 45

      tiltRef.current.x = THREE.MathUtils.clamp(gamma / 45, -1, 1)
      tiltRef.current.y = THREE.MathUtils.clamp((beta - 45) / 45, -1, 1)
    }

    window.addEventListener('deviceorientation', handleOrientation, true)
    return () =>
      window.removeEventListener('deviceorientation', handleOrientation, true)
  }, [])

  useFrame((state, delta) => {
    const { camera } = state
    const tilt = tiltRef.current
    const pointer = pointerRef.current
    const motion = reducedMotion ? 0 : 1

    const aspect = state.viewport.aspect || state.camera.aspect || 1
    const maxScale = mode === 'portrait' ? 1.4 : 1.7
    const portraitScale = THREE.MathUtils.clamp(1 / aspect, 1, maxScale)

    let targetZ =
      (mode === 'finale' ? 8.4 : mode === 'portrait' ? 7.4 : 8) *
      portraitScale
    if (stage === 'glow') targetZ = 5.4 * portraitScale
    if (stage === 'burst' || stage === 'leaving') targetZ = 3.6 * portraitScale

    const targetX = pointer.x * 0.5 * motion + tilt.x * 0.3 * motion
    const targetY = pointer.y * 0.3 * motion + tilt.y * 0.22 * motion

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      targetX,
      2.5,
      delta,
    )
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      targetY,
      2.5,
      delta,
    )
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      targetZ,
      2.2,
      delta,
    )
    camera.lookAt(0, 0.04, 0)
  })

  return null
}

export default CameraRig
