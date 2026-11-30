import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function createGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256

  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128)

  gradient.addColorStop(0, 'rgba(255, 176, 198, 0.95)')
  gradient.addColorStop(0.3, 'rgba(255, 92, 138, 0.4)')
  gradient.addColorStop(0.65, 'rgba(198, 54, 96, 0.12)')
  gradient.addColorStop(1, 'rgba(120, 20, 60, 0)')

  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  return texture
}

function GlowSprite({ intensity = 0.6, reducedMotion = false }) {
  const spriteRef = useRef(null)
  const texture = useMemo(() => createGlowTexture(), [])

  useEffect(() => () => texture.dispose(), [texture])

  useFrame((state, delta) => {
    const sprite = spriteRef.current
    if (!sprite) return

    const elapsed = state.clock.elapsedTime
    const pulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 0.9) * 0.035
    const targetScale = (6.4 + intensity * 2.4) * pulse

    sprite.scale.x = THREE.MathUtils.damp(sprite.scale.x, targetScale, 3, delta)
    sprite.scale.y = sprite.scale.x
    sprite.material.opacity = THREE.MathUtils.damp(
      sprite.material.opacity,
      0.16 + intensity * 0.24,
      3,
      delta,
    )
  })

  return (
    <sprite ref={spriteRef} position={[0, 0, -1.4]} scale={[7, 7, 1]}>
      <spriteMaterial
        map={texture}
        color="#ff4f86"
        transparent
        opacity={0.3}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </sprite>
  )
}

export default GlowSprite
