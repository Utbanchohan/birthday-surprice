function fitText(context, text, weight, size, maxWidth, letterSpacing) {
  let current = size

  while (current > 20) {
    context.font = `${weight} ${current}px "Inter", Arial, sans-serif`
    context.letterSpacing = `${letterSpacing}px`
    if (context.measureText(text).width <= maxWidth) break
    current -= 3
  }

  return current
}

export function createDotTextLayout(
  name,
  { maxWidth = 3, maxHeight = 0.8 } = {},
) {
  if (typeof document === 'undefined') {
    return { count: 0, positions: new Float32Array(0) }
  }

  const canvas = document.createElement('canvas')
  canvas.width = 1400
  canvas.height = 500

  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = '#ffffff'

  const kickerSize = fitText(
    context,
    'HAPPY BIRTHDAY',
    '600',
    58,
    1180,
    12,
  )
  context.font = `600 ${kickerSize}px "Inter", Arial, sans-serif`
  context.letterSpacing = '12px'
  context.fillText('HAPPY BIRTHDAY', canvas.width / 2, 125)

  const displayName = String(name || '').toUpperCase()
  const nameSize = fitText(context, displayName, '700', 168, 1260, 16)
  context.font = `700 ${nameSize}px "Inter", Arial, sans-serif`
  context.letterSpacing = '16px'
  context.fillText(displayName, canvas.width / 2, 330)

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
  const step = 4
  const points = []

  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const alpha = pixels[(y * canvas.width + x) * 4 + 3]
      if (alpha > 128) points.push([x, y])
    }
  }

  if (points.length === 0) {
    return { count: 0, positions: new Float32Array(0) }
  }

  const aspect = canvas.width / canvas.height
  let worldHeight = maxHeight
  let worldWidth = worldHeight * aspect

  if (worldWidth > maxWidth) {
    worldWidth = maxWidth
    worldHeight = worldWidth / aspect
  }

  const positions = new Float32Array(points.length * 3)

  points.forEach(([x, y], index) => {
    const offset = index * 3
    positions[offset] = ((x + 0.5) / canvas.width - 0.5) * worldWidth
    positions[offset + 1] =
      (0.5 - (y + 0.5) / canvas.height) * worldHeight
    positions[offset + 2] = 0
  })

  return {
    count: points.length,
    positions,
    worldWidth,
    worldHeight,
  }
}
