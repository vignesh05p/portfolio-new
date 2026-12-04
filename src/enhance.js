// Progressive enhancement for the prerendered page. No framework, no state:
// the markup is already complete, this only layers on the behaviours that
// genuinely need script.

export function enhance() {
  markActiveSection()
  deterCasualCopying()
  clickToPlayVideos()
  revealOnScroll()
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
