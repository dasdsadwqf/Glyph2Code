const sampleUnit = 1 << 14

/** Pixel-center sampling of the outward publication grid with fixed-point increments. */
export function affineSampleAxis(length: number, offset: number, deviceSize: number, nativeSize: number) {
  const ratio = sampleUnit * nativeSize / deviceSize
  const step = Math.floor(ratio)
  const firstCenter = Math.floor(ratio / 2) - sampleUnit / 2
  const clamp = (cell: number) => Math.max(0, Math.min(nativeSize - 1, cell))

  return Array.from({ length }, (_, index) => {
    const position = (firstCenter + (offset + index) * step) / sampleUnit
    const cell = Math.floor(position)
    return { first: clamp(cell), second: clamp(cell + 1), fraction: position - cell }
  })
}

/** Each output axis accumulates into an integer channel before the next blend. */
export function affineBilinearChannel(a: number, b: number, c: number, d: number, x: number, y: number) {
  const upper = Math.floor(a + (b - a) * x)
  const lower = Math.floor(c + (d - c) * x)
  return Math.floor(upper + (lower - upper) * y)
}
