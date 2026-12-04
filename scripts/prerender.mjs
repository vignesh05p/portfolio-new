import { readdir, readFile, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const PAGE = 'dist/index.html'
let html = await readFile(PAGE, 'utf8')

const markup = render()
if (!html.includes('<div id="root"></div>')) {
  throw new Error('prerender: mount point not found in dist/index.html')
}
html = html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`)

// Preload the latin subset the page actually renders with. It is requested from
// inside the stylesheet, so without this the browser only discovers it after
// CSS parsing — which is what causes the visible font swap.
const assets = await readdir('dist/assets')
// Inter for body text, Fraunces for the headline.
const preloads = [
  /^inter-latin-wght-normal-.*\.woff2$/,
  /^fraunces-latin-opsz-normal-.*\.woff2$/,
]
  .map((re) => assets.find((f) => re.test(f)))
  .filter(Boolean)
const latin = preloads.join(', ')
for (const file of preloads) {
  html = html.replace(
    '</head>',
    `  <link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />\n  </head>`
  )
}

await writeFile(PAGE, html)
console.log(
  `prerender: injected ${markup.length.toLocaleString()} bytes of markup` +
    (latin ? ` + font preload (${latin})` : '')
)
