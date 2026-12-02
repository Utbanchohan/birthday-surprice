import { createRandom } from './seededRandom'

function smoothstep(edge0, edge1, value) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

const portraitCache = new Map()

const PORTRAIT_MAX_WIDTH = 4.2
const PORTRAIT_MAX_HEIGHT = 3.6

export function clearPortraitCache() {
  portraitCache.clear()
}

export function getPortraitParticleBudget() {
  if (typeof window === 'undefined') return 180000

  const width = window.innerWidth
  const cores = navigator.hardwareConcurrency || 4
  const isMobile = width <= 640
  const isTablet = width <= 1024

  if (isMobile) {
    if (cores >= 8) return 220000
    if (cores >= 6) return 200000
    return 180000
  }

  if (isTablet) {
    return cores >= 8 ? 240000 : 210000
  }

  if (cores >= 4) return 300000
  return 260000
}

export function fitPortrait(aspect) {
  let worldHeight = PORTRAIT_MAX_HEIGHT
  let worldWidth = worldHeight * aspect

  if (worldWidth > PORTRAIT_MAX_WIDTH) {
    worldWidth = PORTRAIT_MAX_WIDTH
    worldHeight = worldWidth / aspect
  }

  return { worldWidth, worldHeight }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () =>
      reject(new Error('The portrait image could not be loaded.'))
    image.src = src
  })
}

export function processPortrait(
  src,
  { particleCount = 180000, version = 'default' } = {},
) {
  const count = Math.max(1, Math.round(particleCount))
  const cacheKey = `${src}|${count}|${version}`

  if (portraitCache.has(cacheKey)) {
    return portraitCache.get(cacheKey)
  }

  const promise = (async () => {
    const image = await loadImage(src)
    const sourceWidth = image.naturalWidth || image.width
    const sourceHeight = image.naturalHeight || image.height

    if (!sourceWidth || !sourceHeight) {
      throw new Error('The portrait image has invalid dimensions.')
    }

    const sourcePixels = sourceWidth * sourceHeight
    const targetPixels = Math.min(count, sourcePixels)
    const scale = Math.sqrt(targetPixels / sourcePixels)
    const width = Math.max(1, Math.round(sourceWidth * scale))
    const height = Math.max(1, Math.round(sourceHeight * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.drawImage(image, 0, 0, width, height)

    const pixels = context.getImageData(0, 0, width, height).data
    const aspect = width / height
    const { worldWidth, worldHeight } = fitPortrait(aspect)

    let opaqueCount = 0
    for (let index = 0; index < width * height; index += 1) {
      if (pixels[index * 4 + 3] > 0) opaqueCount += 1
    }

    if (opaqueCount === 0) {
      throw new Error('The portrait image is fully transparent.')
    }

    const random = createRandom(width * height + opaqueCount + 17)
    const positions = new Float32Array(opaqueCount * 3)
    const startPositions = new Float32Array(opaqueCount * 3)
    const colors = new Float32Array(opaqueCount * 3)
    let sampleIndex = 0

    for (let pixelY = 0; pixelY < height; pixelY += 1) {
      for (let pixelX = 0; pixelX < width; pixelX += 1) {
        const pixelIndex = pixelY * width + pixelX
        const pixelOffset = pixelIndex * 4

        if (pixels[pixelOffset + 3] === 0) continue

        const offset = sampleIndex * 3
        const normalizedX = (pixelX + 0.5) / width - 0.5
        const normalizedY = (pixelY + 0.5) / height - 0.5
        const worldX = normalizedX * worldWidth
        const worldY = (0.5 - (normalizedY + 0.5)) * worldHeight

        positions[offset] = worldX
        positions[offset + 1] = worldY
        positions[offset + 2] = 0

        startPositions[offset] = worldX + (random() - 0.5) * 1.8
        startPositions[offset + 1] =
          -worldHeight / 2 - 2.5 - random() * 2.5
        startPositions[offset + 2] = 0

        const red = pixels[pixelOffset] / 255
        const green = pixels[pixelOffset + 1] / 255
        const blue = pixels[pixelOffset + 2] / 255
        const edgeX = (pixelX / width - 0.5) * 2
        const edgeY = (pixelY / height - 0.5) * 2
        const distance = Math.sqrt(edgeX * edgeX + edgeY * edgeY)
        const edgeFade = 1 - smoothstep(0.78, 1.05, distance)

        colors[offset] = red * edgeFade
        colors[offset + 1] = green * edgeFade
        colors[offset + 2] = blue * edgeFade

        sampleIndex += 1
      }
    }

    return {
      count: sampleIndex,
      positions: positions.subarray(0, sampleIndex * 3),
      startPositions: startPositions.subarray(0, sampleIndex * 3),
      colors: colors.subarray(0, sampleIndex * 3),
      width,
      height,
      sourceWidth,
      sourceHeight,
      aspect,
      worldWidth,
      worldHeight,
    }
  })()

  portraitCache.set(cacheKey, promise)

  promise.catch(() => {
    portraitCache.delete(cacheKey)
  })

  return promise
}
