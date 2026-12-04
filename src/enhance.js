// Progressive enhancement for the prerendered page. No framework, no state:
// the markup is already complete, this only layers on the behaviours that
// genuinely need script.
import { formatPrice, layout } from './ticker.js'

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
  roleTaps()
  deskDrift()
  typeTerminal()
  liveTicker()
  countUp()
  timelineProgress()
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
 * Role buttons: hover already lights up the matching desk card in CSS. A tap
 * or click pins it (aria-pressed), so it also works on touch screens.
 */
function roleTaps() {
  const buttons = Array.from(document.querySelectorAll('.role'))
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const pressed = button.getAttribute('aria-pressed') === 'true'
      for (const b of buttons) b.setAttribute('aria-pressed', 'false')
      button.setAttribute('aria-pressed', pressed ? 'false' : 'true')
    })
  }
}

/** Desk items drift a few pixels with the pointer, each at its own depth. */
function deskDrift() {
  const desk = document.querySelector('[data-desk]')
  const hero = document.querySelector('.hero')
  if (!desk || !hero || reducedMotion()) return
  if (!window.matchMedia('(pointer: fine)').matches) return

  let frame = 0
  hero.addEventListener('pointermove', (event) => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const rect = hero.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      desk.style.setProperty('--mx', x.toFixed(3))
      desk.style.setProperty('--my', y.toFixed(3))
    })
  })
  hero.addEventListener('pointerleave', () => {
    desk.style.setProperty('--mx', '0')
    desk.style.setProperty('--my', '0')
  })
}

/**
 * The terminal card types its commands one by one, then prints the result.
 * The prerendered card shows every line, so it reads fine without script.
 */
function typeTerminal() {
  const card = document.querySelector('[data-terminal]')
  if (!card || reducedMotion()) return
  const list = card.querySelector('.terminal__body')
  const entries = Array.from(list.children).map((li) => ({
    command: li.querySelector('.terminal__text').textContent,
    html: li.innerHTML,
  }))
  if (!entries.length) return

  const MAX = 3
  let index = 0
  let running = false
  let visible = false

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  async function step() {
    // When typing starts, keep the last finished lines so the card is never
    // empty, then type new ones beneath them.
    if (index === 0) {
      while (list.children.length > MAX - 1) list.firstElementChild.remove()
      list.classList.add('is-live')
    }
    const { command, html } = entries[index % entries.length]
    index++
    const li = document.createElement('li')
    li.className = 'terminal__entry is-typing'
    li.innerHTML = html
    const text = li.querySelector('.terminal__text')
    text.textContent = ''
    list.appendChild(li)
    while (list.children.length > MAX) list.firstElementChild.remove()

    for (let i = 1; i <= command.length; i++) {
      text.textContent = command.slice(0, i)
      await wait(26 + Math.random() * 30)
    }
    await wait(260)
    li.classList.remove('is-typing')
    await wait(1900)
  }

  async function run() {
    if (running) return
    running = true
    while (visible && !document.hidden) await step()
    running = false
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) run()
  }).observe(card)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && visible) run()
  })
}

/**
 * The trading card's tape: the last candle moves every second or so and a new
 * one opens every few ticks. Hovering shows that candle's open/high/low/close.
 */
function liveTicker() {
  const svg = document.querySelector('[data-ticker]')
  if (!svg) return
  const candles = JSON.parse(svg.dataset.candles || '[]')
  if (!candles.length) return

  const groups = Array.from(svg.querySelectorAll('.candle'))
  const lastLine = svg.querySelector('.ticker__last')
  const cross = svg.querySelector('.ticker__cross')
  const priceEl = document.querySelector('[data-ticker-price]')
  const changeEl = document.querySelector('[data-ticker-change]')
  const readout = document.querySelector('[data-ticker-readout]')
  const defaultReadout = readout ? readout.textContent : ''
  let hoverIndex = -1

  function draw() {
    const { bars, lastY } = layout(candles)
    bars.forEach((bar, i) => {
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
    lastLine.setAttribute('y1', lastY)
    lastLine.setAttribute('y2', lastY)

    const last = candles[candles.length - 1]
    const change = ((last.close - candles[0].open) / candles[0].open) * 100
    if (priceEl && priceEl.firstChild) priceEl.firstChild.textContent = formatPrice(last.close)
    if (changeEl) {
      changeEl.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`
      changeEl.classList.toggle('is-up', change >= 0)
      changeEl.classList.toggle('is-down', change < 0)
    }
    if (hoverIndex >= 0) showReadout(hoverIndex)
    return bars
  }

  function showReadout(i) {
    const c = candles[i]
    if (!readout || !c) return
    readout.textContent = `O ${formatPrice(c.open)}  H ${formatPrice(c.high)}  L ${formatPrice(c.low)}  C ${formatPrice(c.close)}`
  }

  let bars = draw()

  svg.addEventListener('pointermove', (event) => {
    const rect = svg.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 240
    let nearest = 0
    let best = Infinity
    bars.forEach((bar, i) => {
      const d = Math.abs(bar.cx - x)
      if (d < best) {
        best = d
        nearest = i
      }
    })
    hoverIndex = nearest
    cross.setAttribute('x1', bars[nearest].cx)
    cross.setAttribute('x2', bars[nearest].cx)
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
  let visible = false
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  }).observe(svg)

  setInterval(() => {
    if (!visible || document.hidden) return
    ticks++
    const last = candles[candles.length - 1]
    if (ticks % 7 === 0) {
      candles.shift()
      const open = last.close
      candles.push({ open, close: open, high: open + 2, low: open - 2 })
    } else {
      const close = Math.round((last.close + (Math.random() - 0.47) * 14) * 100) / 100
      last.close = close
      last.high = Math.max(last.high, close)
      last.low = Math.min(last.low, close)
    }
    bars = draw()
  }, 1100)
}

/** Proof numbers count up once when they first come into view. */
function countUp() {
  const items = document.querySelectorAll('[data-count]')
  if (!items.length || reducedMotion() || typeof IntersectionObserver === 'undefined') return

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        const el = entry.target
        const target = Number(el.dataset.count)
        const start = performance.now()
        const duration = 1400
        const frame = (now) => {
          const t = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - t, 3)
          el.textContent = Math.round(target * eased).toLocaleString('en-US')
          if (t < 1) requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      }
    },
    { threshold: 0.6 }
  )
  for (const el of items) observer.observe(el)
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
