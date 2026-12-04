// Progressive enhancement for the prerendered page. No framework, no state:
// the markup is already complete, this only layers on the behaviours that
// genuinely need script.
import { TICKER, formatPrice, layout } from './ticker.js'

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function enhance() {
  markActiveSection()
  deterCasualCopying()
  clickToPlayVideos()
  revealOnScroll()
  istClocks()
  tenure()
  copyButtons()
  timelineProgress()
  studio()
}

/** Every [data-ist-clock] shows the current time in Udupi (IST). */
function istClocks() {
  const clocks = document.querySelectorAll('[data-ist-clock]')
  if (!clocks.length) return
  const format = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  const tick = () => {
    const text = `${format.format(new Date())} IST`
    for (const el of clocks) el.textContent = text
  }
  tick()
  setInterval(tick, 20000)
}

/** [data-since="YYYY-MM"] gets the time since then, e.g. "1 yr 1 mo". */
function tenure() {
  const now = new Date()
  for (const el of document.querySelectorAll('[data-since]')) {
    const [year, month] = el.dataset.since.split('-').map(Number)
    const months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month)
    if (months < 1) continue
    const y = Math.floor(months / 12)
    const m = months % 12
    const parts = []
    if (y) parts.push(`${y} yr`)
    if (m) parts.push(`${m} mo`)
    el.textContent = `${parts.join(' ')} so far`
  }
}

/** Copy buttons; falls back to selecting the text if the clipboard refuses. */
function copyButtons() {
  for (const button of document.querySelectorAll('[data-copy]')) {
    const label = button.querySelector('.copy__label')
    button.addEventListener('click', async () => {
      const text = button.dataset.copy
      try {
        await navigator.clipboard.writeText(text)
        if (label) label.textContent = 'Copied'
      } catch {
        const target = button.previousElementSibling
        if (target) {
          const range = document.createRange()
          range.selectNodeContents(target)
          const selection = window.getSelection()
          selection.removeAllRanges()
          selection.addRange(range)
        }
        if (label) label.textContent = 'Selected'
      }
      button.classList.add('is-done')
      setTimeout(() => {
        if (label) label.textContent = 'Copy'
        button.classList.remove('is-done')
      }, 1800)
    })
  }
}

/**
 * The experience line fills as you scroll past it, and each dot lights up as
 * the reading line reaches it. Without script the line is simply full.
 */
function timelineProgress() {
  const line = document.querySelector('[data-timeline]')
  if (!line) return
  const dots = Array.from(line.querySelectorAll('.tl'))

  let queued = false
  const update = () => {
    queued = false
    const rect = line.getBoundingClientRect()
    const reading = window.innerHeight * 0.6
    const progress = Math.min(1, Math.max(0, (reading - rect.top) / rect.height))
    line.style.setProperty('--progress', progress.toFixed(4))
    for (const item of dots) {
      item.classList.toggle('is-ahead', item.getBoundingClientRect().top > reading)
    }
  }
  const schedule = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(update)
  }
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  update()
}

/**
 * Sheets and notes ease up into place as they scroll in. Only elements that
 * start below the fold are hidden, and only once script is running, so the
 * prerendered page is complete without it and nothing on screen blinks out.
 * Skipped entirely for visitors who prefer reduced motion.
 */
function revealOnScroll() {
  if (typeof IntersectionObserver === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const fold = window.innerHeight
  const pending = Array.from(document.querySelectorAll('[data-reveal]')).filter(
    (el) => el.getBoundingClientRect().top > fold * 0.92
  )
  if (!pending.length) return

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.remove('is-pending')
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  )

  for (const el of pending) {
    el.classList.add('is-pending')
    observer.observe(el)
  }
}

/**
 * Swaps a video thumbnail link for the YouTube player on click, so nothing
 * from YouTube runs until a visitor asks for it. Modified clicks (new tab,
 * etc.) fall through to the plain link.
 */
function clickToPlayVideos() {
  for (const link of document.querySelectorAll('a[data-video-id]')) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()

      const id = encodeURIComponent(link.dataset.videoId)
      const iframe = document.createElement('iframe')
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`
      iframe.title = link.dataset.videoTitle || 'YouTube video'
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      iframe.allowFullscreen = true
      iframe.referrerPolicy = 'strict-origin-when-cross-origin'
      iframe.className = 'video__frame'

      link.replaceWith(iframe)
      iframe.focus()
    })
  }
}

/**
 * Marks the nav link for the section being read: the last section whose top
 * has passed a line 35% down the viewport. Sections without a nav link (and
 * the hero) clear the mark, and the bottom of the page always means the last
 * section, which may be too short to reach the line.
 */
function markActiveSection() {
  const links = Array.from(document.querySelectorAll('.nav__link'))
  if (!links.length) return

  const linkFor = new Map()
  for (const link of links) {
    const id = (link.getAttribute('href') || '').slice(1)
    if (id) linkFor.set(id, link)
  }
  const sections = Array.from(document.querySelectorAll('main > section[id]'))

  let queued = false
  const update = () => {
    queued = false
    const line = window.innerHeight * 0.35
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4

    let current = null
    if (atBottom) current = sections[sections.length - 1]
    else {
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section
        else break
      }
    }

    const active = current && linkFor.get(current.id)
    for (const link of links) {
      if (link === active) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    }
  }

  const schedule = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(update)
  }

  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  update()
}

/**
 * Friction against casual copying. Deliberately narrow: it never touches
 * keyboard navigation, focus, or links, and anything a visitor actually needs
 * to copy — the email address, profile URLs — stays selectable. This is not
 * content security; the page source remains fully readable.
 */
function deterCasualCopying() {
  document.addEventListener('contextmenu', (event) => {
    // Links keep their menu so "open in new tab" and "copy link" still work.
    if (event.target.closest && event.target.closest('a')) return
    event.preventDefault()
  })

  document.addEventListener('copy', (event) => {
    if (!selectionIsExempt()) event.preventDefault()
  })
}

function selectionIsExempt() {
  const selection = document.getSelection()
  if (!selection || selection.rangeCount === 0) return false
  const node = selection.getRangeAt(0).commonAncestorContainer
  const element = node.nodeType === 1 ? node : node.parentElement
  return Boolean(element && element.closest('a, [data-selectable]'))
}

/**
 * The hero studio. The four headline lines are radio buttons, so switching
 * already works in CSS; this adds keys 1–4, a slow auto-tour that stops the
 * moment the visitor takes over, and the pointer-driven parts of each mode.
 */
function studio() {
  const hero = document.querySelector('.hero')
  const canvas = document.querySelector('[data-canvas]')
  if (!hero || !canvas) return

  const inputs = Array.from(hero.querySelectorAll('.mode-input'))
  const current = () => (inputs.find((i) => i.checked) || inputs[0]).value
  const select = (id) => {
    const input = inputs.find((i) => i.value === id)
    if (!input || input.checked) return
    input.checked = true
    input.dispatchEvent(new Event('change', { bubbles: true }))
  }

  let heroVisible = true
  new IntersectionObserver(
    ([entry]) => {
      heroVisible = entry.isIntersecting
      hero.classList.toggle('is-paused', !heroVisible)
    },
    { threshold: 0.2 }
  ).observe(hero)

  // Auto-tour: the active line's timer bar runs in CSS; when it finishes,
  // move to the next craft. Any real interaction ends the tour for good.
  let touring = !reducedMotion()
  const stopTour = () => {
    touring = false
    hero.classList.remove('is-auto')
  }
  if (touring) hero.classList.add('is-auto')
  hero.addEventListener('animationend', (event) => {
    if (!touring || event.animationName !== 'timer') return
    const i = inputs.findIndex((x) => x.checked)
    select(inputs[(i + 1) % inputs.length].value)
  })
  for (const input of inputs) {
    input.addEventListener('change', (event) => {
      if (event.isTrusted) stopTour()
    })
  }
  canvas.addEventListener('pointerdown', stopTour)
  canvas.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') stopTour()
  })

  document.addEventListener('keydown', (event) => {
    if (!heroVisible || event.metaKey || event.ctrlKey || event.altKey) return
    const target = event.target
    if (target && target.closest && target.closest('textarea, [contenteditable], input:not([type=radio])')) return
    const n = Number(event.key)
    if (n >= 1 && n <= inputs.length) {
      stopTour()
      select(inputs[n - 1].value)
    }
  })

  // Pointer position, shared by the AI reticle, the design guides and the
  // video scrubber.
  const xy = canvas.querySelector('[data-xy]')
  let frame = 0
  let scrubbing = false
  let lastEvent = null
  let queued = 0

  const applyPointer = () => {
    queued = 0
    const rect = canvas.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (lastEvent.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (lastEvent.clientY - rect.top) / rect.height))
    canvas.style.setProperty('--px', px.toFixed(4))
    canvas.style.setProperty('--py', py.toFixed(4))
    if (xy) xy.textContent = `X ${Math.round(px * 388)} Y ${Math.round(py * 388)}`
    if (current() === 'video') {
      scrubbing = true
      showFrame(Math.min(8, Math.floor(px * 9)))
    }
  }
  canvas.addEventListener('pointermove', (event) => {
    lastEvent = event
    if (!queued) queued = requestAnimationFrame(applyPointer)
  })
  canvas.addEventListener('pointerleave', () => {
    scrubbing = false
    canvas.style.setProperty('--px', '0.5')
    canvas.style.setProperty('--py', '0.36')
  })

  // Video: frames, playhead, thumbnails and timecode move together.
  const thumbs = Array.from(canvas.querySelectorAll('.thumb'))
  const timecode = canvas.querySelector('[data-timecode]')
  const pad = (n) => String(n).padStart(2, '0')
  function showFrame(f) {
    frame = f
    canvas.style.setProperty('--frame', String(f))
    thumbs.forEach((t, i) => t.classList.toggle('is-on', i === f))
    if (timecode) {
      const seconds = f * 0.35
      timecode.textContent = `00:00:${pad(Math.floor(seconds))}:${pad(Math.round((seconds % 1) * 24))}`
    }
  }
  canvas.classList.add('is-driven')
  showFrame(0)
  if (!reducedMotion()) {
    setInterval(() => {
      if (current() !== 'video' || scrubbing || !heroVisible || document.hidden) return
      showFrame((frame + 1) % 9)
    }, 350)
  }

  // Design: swatches recolour the selection.
  const swatches = Array.from(canvas.querySelectorAll('[data-swatch]'))
  for (const swatch of swatches) {
    swatch.addEventListener('click', () => {
      stopTour()
      canvas.style.setProperty('--sel', swatch.dataset.swatch)
      for (const s of swatches) s.setAttribute('aria-pressed', s === swatch ? 'true' : 'false')
    })
  }

  studioChat(canvas, () => current() === 'ai' && heroVisible && !document.hidden)
  studioChart(canvas, () => current() === 'trading' && heroVisible && !document.hidden)
}

/** AI mode: the prompt types a question, then shows the answer, in turn. */
function studioChat(canvas, active) {
  const box = canvas.querySelector('[data-chat]')
  if (!box || reducedMotion()) return
  const pairs = Array.from(box.querySelectorAll('.prompt__pair')).map((p) => ({
    ask: p.querySelector('.prompt__text').textContent,
    answer: p.querySelector('.prompt__answer').textContent,
  }))
  const slot = box.querySelector('.prompt__pair')
  const askEl = slot.querySelector('.prompt__text')
  const answerEl = slot.querySelector('.prompt__answer')
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  let index = 0
  ;(async function loop() {
    for (;;) {
      if (!active()) {
        await wait(400)
        continue
      }
      const { ask, answer } = pairs[index % pairs.length]
      index++
      box.classList.add('is-typing')
      answerEl.textContent = answer
      for (let i = 1; i <= ask.length; i++) {
        askEl.textContent = ask.slice(0, i)
        await wait(40 + Math.random() * 40)
      }
      await wait(280)
      box.classList.remove('is-typing')
      await wait(3200)
    }
  })()
}

/**
 * Trading mode: a demo feed. The last candle moves every second or so, a new
 * one opens every few ticks, the depth ladder shifts, and the pointer reads
 * out any candle's open, high, low and close.
 */
function studioChart(canvas, active) {
  const svg = canvas.querySelector('[data-chart]')
  if (!svg) return
  const candles = JSON.parse(svg.dataset.candles || '[]')
  if (!candles.length) return

  const groups = Array.from(svg.querySelectorAll('.candle'))
  const lastLine = svg.querySelector('.chart__last')
  const cross = svg.querySelector('.chart__cross')
  const priceEl = canvas.querySelector('[data-quote-price]')
  const changeEl = canvas.querySelector('[data-quote-change]')
  const readout = canvas.querySelector('[data-chart-readout]')
  const bars = Array.from(canvas.querySelectorAll('[data-depth]'))
  const defaultReadout = readout ? readout.textContent : ''
  let hoverIndex = -1
  let geometry = layout(candles)

  function draw() {
    geometry = layout(candles)
    geometry.bars.forEach((bar, i) => {
      const g = groups[i]
      if (!g) return
      g.classList.toggle('is-up', bar.up)
      g.classList.toggle('is-down', !bar.up)
      const [wick, body] = g.children
      wick.setAttribute('x1', bar.cx)
      wick.setAttribute('x2', bar.cx)
      wick.setAttribute('y1', bar.wickTop)
      wick.setAttribute('y2', bar.wickBottom)
      body.setAttribute('x', bar.x)
      body.setAttribute('y', bar.top)
      body.setAttribute('width', bar.w)
      body.setAttribute('height', bar.h)
    })
    lastLine.setAttribute('y1', geometry.lastY)
    lastLine.setAttribute('y2', geometry.lastY)

    const last = candles[candles.length - 1]
    const change = ((last.close - candles[0].open) / candles[0].open) * 100
    if (priceEl) priceEl.textContent = formatPrice(last.close)
    if (changeEl) {
      changeEl.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`
      changeEl.classList.toggle('is-up', change >= 0)
      changeEl.classList.toggle('is-down', change < 0)
    }
    if (hoverIndex >= 0) showReadout(hoverIndex)
  }

  function showReadout(i) {
    const c = candles[i]
    if (!readout || !c) return
    readout.textContent = `O ${formatPrice(c.open)}  H ${formatPrice(c.high)}  L ${formatPrice(c.low)}  C ${formatPrice(c.close)}`
  }

  svg.addEventListener('pointermove', (event) => {
    const rect = svg.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * TICKER.width
    let nearest = 0
    let best = Infinity
    geometry.bars.forEach((bar, i) => {
      const d = Math.abs(bar.cx - x)
      if (d < best) {
        best = d
        nearest = i
      }
    })
    hoverIndex = nearest
    const cx = geometry.bars[nearest].cx
    cross.setAttribute('x1', cx)
    cross.setAttribute('x2', cx)
    svg.classList.add('is-hover')
    groups.forEach((g, i) => g.classList.toggle('is-picked', i === nearest))
    showReadout(nearest)
  })
  svg.addEventListener('pointerleave', () => {
    hoverIndex = -1
    svg.classList.remove('is-hover')
    groups.forEach((g) => g.classList.remove('is-picked'))
    if (readout) readout.textContent = defaultReadout
  })

  if (reducedMotion()) return

  let ticks = 0
  setInterval(() => {
    if (!active()) return
    ticks++
    const last = candles[candles.length - 1]
    if (ticks % 6 === 0) {
      candles.shift()
      const open = last.close
      candles.push({ open, close: open, high: open + 2, low: open - 2 })
    } else {
      const close = Math.round((last.close + (Math.random() - 0.47) * 16) * 100) / 100
      last.close = close
      last.high = Math.max(last.high, close)
      last.low = Math.min(last.low, close)
    }
    draw()
    for (const bar of bars) {
      bar.style.setProperty('--w', `${Math.round(24 + Math.random() * 66)}%`)
    }
  }, 1000)
}
