import * as THREE from 'three'

export function createGlowPointsMaterial({
  morph = false,
  sizeScale = 1.8,
  pixelRatio = 1.75,
  blending = THREE.AdditiveBlending,
} = {}) {
  const morphAttributes = morph
    ? 'attribute vec3 aStart;\nattribute float aDelay;\nuniform float uProgress;'
    : ''
  const morphLogic = morph
    ? `
        float localProgress = clamp(
          (uProgress - aDelay) / max(0.0001, 1.0 - aDelay),
          0.0,
          1.0
        );
        localProgress = localProgress * localProgress * (3.0 - 2.0 * localProgress);
        transformed = mix(aStart, position, localProgress);
      `
    : ''

  const uniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uSizeScale: { value: sizeScale },
  }

  if (morph) {
    uniforms.uProgress = { value: 0 }
  }

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      attribute vec3 aColor;
      attribute float aPhase;
      attribute float aSize;

      ${morphAttributes}

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uSizeScale;

      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vColor = aColor;

        float twinkle = 0.8 + 0.2 * sin(uTime * 2.4 + aPhase);
        vTwinkle = twinkle;

        vec3 transformed = position;
        ${morphLogic}

        vec4 modelViewPosition = modelViewMatrix * vec4(transformed, 1.0);

        gl_PointSize =
          aSize *
          uPixelRatio *
          uSizeScale *
          (0.92 + twinkle * 0.08);

        gl_Position = projectionMatrix * modelViewPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;

      uniform float uOpacity;

      void main() {
        vec2 centered = gl_PointCoord - 0.5;
        float distanceToCenter = length(centered);

        if (distanceToCenter > 0.5) discard;

        float core = 1.0 - smoothstep(0.0, 0.22, distanceToCenter);
        float halo = 1.0 - smoothstep(0.22, 0.5, distanceToCenter);
        float alpha = (core * 0.99 + halo * 0.28) * uOpacity;

        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending,
  })
}
