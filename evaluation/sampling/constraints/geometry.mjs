import { sum } from './bounds.mjs'

// Preserve low parts in a non-overlapping expansion. Pixel distributions
// use a correctly rounded sum while most other guards use the ordinary sum.
export function preciseSum(values) {
  const parts = []
  for (let x of values) {
    let write = 0
    for (let y of parts) {
      if (Math.abs(x) < Math.abs(y)) [x, y] = [y, x]
      const hi = x + y, lo = y - (hi - x)
      if (lo) parts[write++] = lo
      x = hi
    }
    parts.length = write
    if (x) parts.push(x)
  }
  let hi = parts.pop() ?? 0
  while (parts.length) {
    const x = hi, y = parts.pop()
    hi = x + y
    const lo = y - (hi - x)
    if (lo) {
      if (parts.length && Math.sign(lo) === Math.sign(parts.at(-1)) && hi + lo * 2 - hi === lo * 2) {
        hi += lo * 2
      }
      break
    }
  }
  return hi
}

// Dekker split for finite, normally scaled geometry inputs. Recover the
// product error, then round a*b+c once, even when there is cancellation.
function productParts(a, b) {
  const u = a * 134217729, v = b * 134217729
  const ah = u - (u - a), al = a - ah
  const bh = v - (v - b), bl = b - bh
  const product = a * b
  const error = ((ah * bh - product + ah * bl) + al * bh) + al * bl
  return [product, error]
}

export function fused(a, b, c) {
  return preciseSum([...productParts(a, b), c])
}

// Math.hypot's last bit is engine-dependent. Scale by an exact power of
// two, retain both halves of each square, then correct the rounded root.
function magnitude(values) {
  const peak = Math.max(...values.map(Math.abs))
  if (!peak || !Number.isFinite(peak)) return peak
  const scale = 2 ** Math.min(1023, Math.floor(Math.log2(peak)))
  const squares = values.flatMap(x => productParts(x / scale, x / scale))
  const root = Math.sqrt(preciseSum(squares))
  const residual = preciseSum(squares.concat(productParts(-root, root)))
  return (root + residual / (2 * root)) * scale
}

export function nextAfter(value, target) {
  if (value === target) return target
  if (!value) return Math.sign(target) * Number.MIN_VALUE
  const f = new Float64Array([value])
  const bits = new BigUint64Array(f.buffer)
  bits[0] += (value < target) === (value > 0) ? 1n : -1n
  return f[0]
}

const pairs = [[0, 1], [0, 2], [1, 2]]

function positiveDefinite(rows) {
  const scale = Math.max(...rows.flat().map(Math.abs))
  if (!scale || pairs.some(([i, j]) => Math.abs(rows[i][j] - rows[j][i]) > scale * 1e-10)) return false
  const [a, d, f] = rows.map((row, i) => row[i] / scale)
  const [b, c, e] = pairs.map(([i, j]) => rows[i][j] / scale)
  return a > 0 && a * d - b * b > 0 &&
    preciseSum([a * d * f, 2 * b * c * e, -a * e * e, -d * c * c, -f * b * b]) > 0
}

export function validGeometry(values, rule) {
  if (rule.positiveSemidefinite2) {
    const scale = Math.max(...values.map(Math.abs))
    if (!scale) return true
    const [a, b, d] = values.map(v => v / scale)
    return a >= 0 && d >= 0 && (a + d - magnitude([a - d, 2 * b])) / 2 >= -1e-12
  }
  if (rule.symmetricPositiveDefinite3) return positiveDefinite(values)
  if (rule.unitLength) return Math.abs(magnitude(values) - 1) <= rule.unitLength.tolerance
  return rule.maxMagnitude == null || magnitude(values) <= rule.maxMagnitude * (1 + 1e-12)
}

export function constructGeometry(values, rule) {
  if (rule.positiveSemidefinite2) {
    const [xx, xy, yy] = values
    if (xy) {
      const bound = Math.abs(rule.items[1][xy < 0 ? 'min' : 'max'])
      values[1] = xy * Math.min(1, Math.sqrt(xx) * Math.sqrt(yy) / bound)
    }
  } else if (rule.symmetricPositiveDefinite3) {
    for (const [i, j] of pairs) values[j][i] = values[i][j]
    if (!positiveDefinite(values)) {
      const sizes = values.map((row, i) => sum(row.map((v, j) => i === j ? 0 : Math.abs(v))))
      const factor = Math.min(...sizes.map((size, i) => size ? values[i][i] / (2 * size) : Infinity))
      for (const [i, j] of pairs) values[i][j] = values[j][i] = values[i][j] * factor
    }
  } else if (rule.unitLength) {
    const index = rule.unitLength.solvedIndex
    const squared = sum(values.map((v, i) => i === index ? 0 : v * v))
    values[index] = (values[index] < 0 ? -1 : 1) * Math.sqrt(Math.max(0, 1 - squared))
  } else if (rule.maxMagnitude != null) {
    const norm = magnitude(values)
    if (norm > rule.maxMagnitude) return values.map(v => v * (rule.maxMagnitude / norm))
  }
  return values
}

const dot = (a, b) => sum(a.map((x, i) => x * b[i]))

export function orthonormal(record, pairs = [], construct = false) {
  for (const [left, right] of pairs) {
    let x = record[left]
    const y = record[right]
    let norm = magnitude(x)
    if (!construct) {
      if (Math.abs(norm - 1) > 1e-6 || Math.abs(magnitude(y) - 1) > 1e-6 ||
        Math.abs(dot(x, y)) > 1e-6) return false
      continue
    }
    x = norm ? x.map(v => v / norm) : x.map((_, i) => Number(i === 0))
    const projection = dot(x, y)
    let residual = y.map((v, i) => v - projection * x[i])
    norm = magnitude(residual)
    if (norm < 1e-8) {
      const abs = x.map(Math.abs)
      const pivot = abs.indexOf(Math.min(...abs))
      residual = x.map((q, i) => Number(i === pivot) - x[pivot] * q)
      norm = magnitude(residual)
    }
    record[left] = x
    record[right] = residual.map(v => v / norm)
  }
  return true
}
