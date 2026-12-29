// The reference hulls were constructed using Windows binary64 sin/cos
// with fused rounding. V8's Math.sin/cos can differ in the last bit.
// This is a bounded polynomial evaluation for the hull generator's angles
// (at most two revolutions), independent of host libm or CPU extensions.
import { fused } from './geometry.mjs'

// Polynomial coefficients in descending powers of the squared residual.
const cosTerms = [-1.138263981623609e-11, 2.0876146382372144e-9, -2.755731727234489e-7,
  2.4801587298767044e-5, -0.0013888888888887398, 1 / 24]
const sinTerms = [1.5918144304485914e-10, -2.5051132068021698e-8,
  2.7557316103728802e-6, -0.00019841269836761127, 0.00833333333333095]

export function hullDirection(angle) {
  // Reduce to [-pi/4, pi/4], preserving the low part of the residual.
  const a = Math.abs(angle)
  const quadrant = a <= Math.PI / 4 ? 0 : Math.round(a * (2 / Math.PI))
  const main = a - quadrant * (Math.PI / 2)
  const tail = -quadrant * 6.123233995736766e-17
  const x = main + tail, low = (main - x) + tail
  const square = x * x, cube = x * square
  const horner = (value, term) => fused(value, square, term)
  const p = sinTerms.reduce(horner)
  const q = cosTerms.reduce(horner)
  let sin, cos
  if (!quadrant) {
    sin = fused(cube, fused(p, square, -1 / 6), x)
    cos = fused(fused(q, square, -0.5), square, 1)
  } else {
    sin = x - fused(cube, 1 / 6, square * (low / 2 - cube * p) - low)
    const leading = 1 - square / 2
    const correction = fused(-x, low, 1 - leading - square / 2)
    cos = leading + fused(q, square * square, correction)
  }
  const horizontal = quadrant % 2 ? sin : cos
  const vertical = quadrant % 2 ? cos : sin
  return [((quadrant + 1) & 2) ? -horizontal : horizontal,
    ((quadrant & 2) !== 0) !== (angle < 0) ? -vertical : vertical]
}
