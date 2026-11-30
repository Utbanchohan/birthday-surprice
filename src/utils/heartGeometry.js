import * as THREE from 'three'

export function createHeartGeometry(scale = 0.13) {
  const shape = new THREE.Shape()

  shape.moveTo(5, 5)
  shape.bezierCurveTo(5, 5, 4, 0, 0, 0)
  shape.bezierCurveTo(-6, 0, -6, 7, -6, 7)
  shape.bezierCurveTo(-6, 11, -3, 15.4, 5, 19)
  shape.bezierCurveTo(12, 15.4, 16, 11, 16, 7)
  shape.bezierCurveTo(16, 7, 16, 0, 10, 0)
  shape.bezierCurveTo(7, 0, 5, 5, 5, 5)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 2.6,
    steps: 1,
    curveSegments: 32,
    bevelEnabled: true,
    bevelThickness: 0.7,
    bevelSize: 0.65,
    bevelSegments: 6,
  })

  geometry.center()
  geometry.scale(scale, scale, scale)
  geometry.rotateZ(Math.PI)

  return geometry
}
