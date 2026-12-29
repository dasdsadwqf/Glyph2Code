// The published streams use MT19937 with CPython's integer initialization,
// high-bit rejection for integer ranges, and 53-bit uniform floating draws.
// Changing even the choice of sampling algorithm changes later fields.
const N = 624
const M = 397

function seedWords(seed) {
  // SHA-256 bytes describe an unsigned big-endian integer. The initialization
  // array contains that integer's words least significant first.
  if (Buffer.isBuffer(seed)) {
    const words = []
    for (let end = seed.length; end > 0; end -= 4) {
      words.push(seed.readUIntBE(Math.max(0, end - 4), Math.min(4, end)))
    }
    while (words.length > 1 && words.at(-1) === 0) words.pop()
    return words
  }
  if (typeof seed !== 'bigint' && !Number.isSafeInteger(seed)) throw new TypeError('Invalid integer seed')
  let value = BigInt(seed)
  if (value < 0) value = -value
  const words = []
  do {
    words.push(Number(value & 0xffffffffn))
    value >>= 32n
  } while (value)
  return words
}

export class Random {
  #mt = new Uint32Array(N)
  #index = N

  constructor(seed) {
    const key = seedWords(seed)
    if (!key.length) throw new TypeError('Empty seed')
    const mt = this.#mt
    mt[0] = 19650218
    for (let i = 1; i < N; i++) {
      const x = mt[i - 1]
      mt[i] = Math.imul(x ^ (x >>> 30), 1812433253) + i
    }
    let i = 1
    for (let k = 0; k < Math.max(N, key.length); k++) {
      const x = mt[i - 1], j = k % key.length
      mt[i] = (mt[i] ^ Math.imul(x ^ (x >>> 30), 1664525)) + key[j] + j
      if (++i === N) {
        mt[0] = mt[N - 1]
        i = 1
      }
    }
    for (let k = 1; k < N; k++) {
      const x = mt[i - 1]
      mt[i] = (mt[i] ^ Math.imul(x ^ (x >>> 30), 1566083941)) - i
      if (++i === N) {
        mt[0] = mt[N - 1]
        i = 1
      }
    }
    mt[0] = 0x80000000
  }

  #word() {
    if (this.#index === N) {
      const mt = this.#mt
      for (let i = 0; i < N; i++) {
        const bits = (mt[i] & 0x80000000) | (mt[(i + 1) % N] & 0x7fffffff)
        mt[i] = mt[(i + M) % N] ^ (bits >>> 1) ^ ((bits & 1) ? 0x9908b0df : 0)
      }
      this.#index = 0
    }
    let x = this.#mt[this.#index++]
    x ^= x >>> 11
    x ^= (x << 7) & 0x9d2c5680
    x ^= (x << 15) & 0xefc60000
    return (x ^ (x >>> 18)) >>> 0
  }

  random() {
    return ((this.#word() >>> 5) * 67108864 + (this.#word() >>> 6)) / 9007199254740992
  }

  uniform(lo, hi) {
    return lo + (hi - lo) * this.random()
  }

  getrandbits(bits) {
    if (bits === 0) return 0
    if (bits <= 32) return this.#word() >>> (32 - bits)
    return this.#word() + (this.#word() >>> (64 - bits)) * 4294967296
  }

  randrange(n) {
    if (!Number.isSafeInteger(n) || n <= 0) throw new RangeError('Invalid random range')
    const bits = n < 4294967296 ? 32 - Math.clz32(n) : 64 - Math.clz32(n / 4294967296)
    let index
    do index = this.getrandbits(bits)
    while (index >= n)
    return index
  }

  randint(lo, hi) {
    return lo + this.randrange(hi - lo + 1)
  }

  choice(values) {
    return values[this.randrange(values.length)]
  }

  shuffle(values) {
    for (let i = values.length - 1; i > 0; i--) {
      const j = this.randrange(i + 1)
      const tmp = values[i]
      values[i] = values[j]
      values[j] = tmp
    }
  }

  sample(values, count) {
    return this.sampleRange(0, values.length, count).map(i => values[i])
  }

  sampleRange(start, stop, count) {
    const n = stop - start
    if (!Number.isSafeInteger(count) || count < 0 || count > n) throw new RangeError('Invalid sample size')
    const result = []
    const threshold = 21 + (count > 5 ? 4 ** Math.ceil(Math.log(count * 3) / Math.log(4)) : 0)
    if (n <= threshold) {
      const pool = Array.from({ length: n }, (_, i) => start + i)
      for (let i = 0; i < count; i++) {
        const j = this.randrange(n - i)
        result.push(pool[j])
        pool[j] = pool[n - i - 1]
      }
    } else {
      const selected = new Set()
      for (let i = 0; i < count; i++) {
        let j
        do j = this.randrange(n)
        while (selected.has(j))
        selected.add(j)
        result.push(start + j)
      }
    }
    return result
  }
}
