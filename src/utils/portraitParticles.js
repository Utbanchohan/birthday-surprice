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
  if (typeof window === 'undefined') return 90000

  const width = window.innerWidth
  const cores = navigator.hardwareConcurrency || 4
  const isMobile = width <= 640
  const isTablet = width <= 1024

  if (isMobile) {
    if (cores >= 8) return 120000
    if (cores >= 6) return 100000
    return 90000
  }

  if (isTablet) {
    return cores >= 8 ? 130000 : 110000
  }

  if (cores >= 4) return 150000
  return 130000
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

let segmenterPromise = null

async function getSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const { FilesetResolver, ImageSegmenter } = await import(
        '@mediapipe/tasks-vision'
      )
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm')
      return ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/models/selfie_segmenter.tflite',
          delegate: 'CPU',
        },
        runningMode: 'IMAGE',
        outputCategoryMask: true,
        outputConfidenceMasks: false,
      })
    })().catch((error) => {
      segmenterPromise = null
      throw error
    })
  }

  return segmenterPromise
}

async function getPersonMask(canvas) {
  const segmenter = await getSegmenter()
  const result = segmenter.segment(canvas)
  const mask = result.categoryMask

  if (!mask) {
    result.close()
    return null
  }

  const data = new Uint8Array(mask.getAsUint8Array())
  const width = mask.width
  const height = mask.height

  result.close()

  let foreground = 0
  for (let index = 0; index < data.length; index += 1) {
    if (data[index] === 0) foreground += 1
  }

  const ratio = foreground / data.length

  if (ratio < 0.03 || ratio > 0.97) {
    return null
  }

  return { data, width, height }
}

export function processPortrait(
  src,
  { particleCount = 90000, version = 'default' } = {},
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

    const imageData = context.getImageData(0, 0, width, height)
    const pixels = imageData.data

    let personMask = null

    try {
      personMask = await getPersonMask(canvas)
    } catch {
      personMask = null
    }

    let opaqueCount = 0
    for (let pixelY = 0; pixelY < height; pixelY += 1) {
      for (let pixelX = 0; pixelX < width; pixelX += 1) {
        const index = pixelY * width + pixelX

        if (pixels[index * 4 + 3] === 0) continue

        if (personMask) {
          const maskX = Math.min(
            personMask.width - 1,
            Math.floor((pixelX / width) * personMask.width),
          )
          const maskY = Math.min(
            personMask.height - 1,
            Math.floor((pixelY / height) * personMask.height),
          )
          const maskValue =
            personMask.data[maskY * personMask.width + maskX]

          if (maskValue !== 0) continue
        }

        opaqueCount += 1
      }
    }

    if (opaqueCount === 0) {
      throw new Error('The portrait image is fully transparent.')
    }

    const random = createRandom(width * height + opaqueCount + 17)
    const aspect = width / height
    const { worldWidth, worldHeight } = fitPortrait(aspect)
    const positions = new Float32Array(opaqueCount * 3)
    const startPositions = new Float32Array(opaqueCount * 3)
    const colors = new Float32Array(opaqueCount * 3)
    let sampleIndex = 0

    for (let pixelY = 0; pixelY < height; pixelY += 1) {
      for (let pixelX = 0; pixelX < width; pixelX += 1) {
        const pixelIndex = pixelY * width + pixelX
        const pixelOffset = pixelIndex * 4

        if (pixels[pixelOffset + 3] === 0) continue

        if (personMask) {
          const maskX = Math.min(
            personMask.width - 1,
            Math.floor((pixelX / width) * personMask.width),
          )
          const maskY = Math.min(
            personMask.height - 1,
            Math.floor((pixelY / height) * personMask.height),
          )
          const maskValue =
            personMask.data[maskY * personMask.width + maskX]

          if (maskValue !== 0) continue
        }

        const offset = sampleIndex * 3
        const worldX = ((pixelX + 0.5) / width - 0.5) * worldWidth
        const worldY = (0.5 - (pixelY + 0.5) / height) * worldHeight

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
        const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue
        const warmth = Math.min(1, Math.max(0, Math.pow(luminance, 0.9) * 1.15))

        const normalizedX = (pixelX / width - 0.5) * 2
        const normalizedY = (pixelY / height - 0.5) * 2
        const distance = Math.sqrt(
          normalizedX * normalizedX + normalizedY * normalizedY,
        )
        const edgeFade = 1 - smoothstep(0.78, 1.05, distance)

        colors[offset] = (0.34 + warmth * 0.66) * edgeFade
        colors[offset + 1] = (0.16 + warmth * 0.77) * edgeFade
        colors[offset + 2] = (0.1 + warmth * 0.68) * edgeFade

        sampleIndex += 1
      }
    }

    const particleLength = sampleIndex * 3

    return {
      count: sampleIndex,
      positions: positions.subarray(0, particleLength),
      startPositions: startPositions.subarray(0, particleLength),
      colors: colors.subarray(0, particleLength),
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
