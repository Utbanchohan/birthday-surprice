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

  let personPixels = 0
  for (let index = 0; index < data.length; index += 1) {
    if (data[index] === 0) personPixels += 1
  }

  const ratio = personPixels / data.length

  if (ratio < 0.05 || ratio > 0.97) {
    return null
  }

  return { data, width, height }
}

export function processPortrait(
  src,
  { particleCount = 180000, version = 'default', cacheKey = null } = {},
) {
  const count = Math.max(1, Math.round(particleCount))
  const portraitKey = cacheKey
    ? `file:${cacheKey}|${count}`
    : `${src}|${count}|${version}`

  if (portraitCache.has(portraitKey)) {
    return portraitCache.get(portraitKey)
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

    let personMask = null
    let crop = null

    try {
      personMask = await getPersonMask(canvas)
    } catch {
      personMask = null
    }

    if (personMask) {
      let minX = personMask.width
      let minY = personMask.height
      let maxX = -1
      let maxY = -1

      for (let maskY = 0; maskY < personMask.height; maskY += 1) {
        for (let maskX = 0; maskX < personMask.width; maskX += 1) {
          if (personMask.data[maskY * personMask.width + maskX] !== 0) {
            continue
          }

          if (maskX < minX) minX = maskX
          if (maskX > maxX) maxX = maskX
          if (maskY < minY) minY = maskY
          if (maskY > maxY) maxY = maskY
        }
      }

      if (maxX >= minX && maxY >= minY) {
        const marginX = (maxX - minX + 1) * 0.08
        const marginY = (maxY - minY + 1) * 0.08
        const left = Math.max(
          0,
          Math.floor(((minX - marginX) / personMask.width) * width),
        )
        const top = Math.max(
          0,
          Math.floor(((minY - marginY) / personMask.height) * height),
        )
        const right = Math.min(
          width,
          Math.ceil(((maxX + marginX + 1) / personMask.width) * width),
        )
        const bottom = Math.min(
          height,
          Math.ceil(((maxY + marginY + 1) / personMask.height) * height),
        )
        const cropWidth = Math.max(1, right - left)
        const cropHeight = Math.max(1, bottom - top)

        if (cropWidth * cropHeight > width * height * 0.02) {
          crop = {
            left,
            top,
            width: cropWidth,
            height: cropHeight,
          }
        }
      }
    }

    const baseWidth = crop ? crop.width : width
    const baseHeight = crop ? crop.height : height
    const aspect = baseWidth / baseHeight
    const { worldWidth, worldHeight } = fitPortrait(aspect)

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

          if (personMask.data[maskY * personMask.width + maskX] !== 0) {
            continue
          }
        }

        opaqueCount += 1
      }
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

        if (personMask) {
          const maskX = Math.min(
            personMask.width - 1,
            Math.floor((pixelX / width) * personMask.width),
          )
          const maskY = Math.min(
            personMask.height - 1,
            Math.floor((pixelY / height) * personMask.height),
          )

          if (personMask.data[maskY * personMask.width + maskX] !== 0) {
            continue
          }
        }

        const offset = sampleIndex * 3
        const normalizedX = crop
          ? (pixelX + 0.5 - crop.left) / crop.width - 0.5
          : (pixelX + 0.5) / width - 0.5
        const normalizedY = crop
          ? (pixelY + 0.5 - crop.top) / crop.height - 0.5
          : (pixelY + 0.5) / height - 0.5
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
        const edgeX = crop
          ? ((pixelX + 0.5 - crop.left) / crop.width - 0.5) * 2
          : (pixelX / width - 0.5) * 2
        const edgeY = crop
          ? ((pixelY + 0.5 - crop.top) / crop.height - 0.5) * 2
          : (pixelY / height - 0.5) * 2
        const distance = Math.sqrt(edgeX * edgeX + edgeY * edgeY)
        const edgeFade = 1 - smoothstep(0.9, 1.1, distance)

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

  portraitCache.set(portraitKey, promise)

  promise.catch(() => {
    portraitCache.delete(portraitKey)
  })

  return promise
}
