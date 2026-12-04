// Demo candlesticks for the hero studio's trading mode. Shared by the
// prerendered SVG (Hero.jsx) and the live updater (enhance.js) so both draw
// the same geometry. This is a simulated feed, not market data, and the
// studio says so.

// Geometry of the studio chart (the hero's trading mode).
export const TICKER = { width: 400, height: 210, count: 36, padX: 8, padY: 16 }

/** Small seeded PRNG (mulberry32) so the build is deterministic. */
export function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function seedCandles(seed = 11, count = TICKER.count) {
  const rand = rng(seed)
  const candles = []
  let close = 24480
  for (let i = 0; i < count; i++) {
    const open = close
    close = Math.round((open + (rand() - 0.45) * 56) * 100) / 100
    candles.push({
      open,
      close,
      high: Math.max(open, close) + Math.round(rand() * 18),
      low: Math.min(open, close) - Math.round(rand() * 18),
    })
  }
  return candles
}

/** Pixel geometry for each candle, plus the last-price line. */
export function layout(candles, dims = TICKER) {
  const { width, height, padX, padY } = dims
  let lo = Infinity
  let hi = -Infinity
  for (const c of candles) {
    lo = Math.min(lo, c.low)
    hi = Math.max(hi, c.high)
  }
  const span = hi - lo || 1
  const y = (v) => padY + ((hi - v) / span) * (height - padY * 2)
  const step = (width - padX * 2) / candles.length
  const body = Math.max(2, step * 0.58)

  const bars = candles.map((c, i) => {
    const cx = padX + step * i + step / 2
    const top = y(Math.max(c.open, c.close))
    const bottom = y(Math.min(c.open, c.close))
    return {
      cx: round(cx),
      x: round(cx - body / 2),
      w: round(body),
      wickTop: round(y(c.high)),
      wickBottom: round(y(c.low)),
      top: round(top),
      h: round(Math.max(1, bottom - top)),
      up: c.close >= c.open,
    }
  })

  const last = candles[candles.length - 1]
  return { bars, lastY: round(y(last.close)), step, lo, hi, y }
}

export function formatPrice(v) {
  return v.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function round(v) {
  return Math.round(v * 10) / 10
}
