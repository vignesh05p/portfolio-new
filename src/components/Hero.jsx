import { chat, links, modes, place, profile, swatches } from '../content.js'
import { TICKER, formatPrice, layout, seedCandles } from '../ticker.js'
import Icon from './Icon.jsx'

// The home page is a small studio. The headline is the menu: four lines, one
// per craft. Picking one turns the studio window into that craft's tool, all
// pointed at the same animated portrait. The switch is a real radio group,
// so it works (in CSS, through :has) before any script runs; enhance.js adds
// keys 1–4, a slow auto-tour and the pointer-driven parts.
export default function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero__layout">
        <div className="hero__text">
          <h1 className="hero__name" id="hero-title">
            Vignesh Prabhu
            <span className="hero__role">
              AI/ML engineer in {place.city}, Karnataka
            </span>
          </h1>
          <p className="hero__where">
            <Icon name="pin" size={15} />
            {place.coords}
            <span className="hero__clock" data-ist-clock>
              India Standard Time
            </span>
          </p>

          <fieldset className="modes">
            <legend className="sr-only">What I do</legend>
            {modes.map((mode, i) => (
              <div className="modes__item" key={mode.id}>
                <input
                  className="mode-input sr-only"
                  type="radio"
                  name="mode"
                  id={`mode-${mode.id}`}
                  value={mode.id}
                  defaultChecked={i === 0}
                />
                <label className="mode" htmlFor={`mode-${mode.id}`}>
                  <span className="mode__key" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="mode__line">{mode.line}</span>
                  <span className="mode__timer" aria-hidden="true" />
                </label>
              </div>
            ))}
          </fieldset>

          <div className="panels">
            {modes.map((mode) => (
              <div className="panel swap" data-mode={mode.id} key={mode.id}>
                <p className="panel__text">{mode.text}</p>
                <ul className="panel__facts" aria-label={`${mode.title} highlights`}>
                  {mode.facts.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
                <a className="panel__cta" href={mode.href}>
                  {mode.cta}
                  <Icon name="arrow" size={15} />
                </a>
              </div>
            ))}
          </div>

          <ul className="hero__links" aria-label="Elsewhere">
            <li>
              <a className="chip chip--ink" href={`mailto:${links.email}`}>
                Email me
              </a>
            </li>
            {[links.github, links.linkedin, links.youtube].map((item) => (
              <li key={item.href}>
                <a className="chip" href={item.href} rel="me noreferrer" target="_blank">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Studio />
      </div>
    </section>
  )
}

function Studio() {
  return (
    <div className="studio" data-studio>
      <div className="studio__bar">
        <span className="studio__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <p className="studio__titles" aria-hidden="true">
          {modes.map((mode) => (
            <span className="swap" data-mode={mode.id} key={mode.id}>
              {mode.window}
            </span>
          ))}
        </p>
      </div>

      <div className="studio__body">
        <div className="tools">
          {modes.map((mode, i) => (
            <label
              className="tools__item"
              htmlFor={`mode-${mode.id}`}
              key={mode.id}
              title={`${mode.title} (${i + 1})`}
            >
              <Icon name={mode.icon} size={20} />
              <span className="tools__name">{mode.title.split(' ')[0]}</span>
            </label>
          ))}
        </div>

        <div className="canvas" data-canvas>
          <picture>
            <source
              media="(prefers-reduced-motion: reduce)"
              srcSet="/vignesh-prabhu-still.webp"
              type="image/webp"
            />
            <source
              media="(prefers-reduced-motion: reduce)"
              srcSet="/vignesh-prabhu-still.jpg"
            />
            <source srcSet="/vignesh-prabhu-animated.webp" type="image/webp" />
            <img
              className="canvas__photo"
              src="/vignesh-prabhu-animated.gif"
              alt={profile.portraitAlt}
              width="388"
              height="388"
              decoding="async"
            />
          </picture>

          <AiLayer />
          <TradingLayer />
          <VideoLayer />
          <DesignLayer />
        </div>
      </div>

      <p className="studio__status">
        <span className="studio__hints">
          {modes.map((mode) => (
            <span className="swap" data-mode={mode.id} key={mode.id}>
              <span className="hint--pointer">{mode.hint}</span>
              <span className="hint--touch">{mode.touchHint}</span>
            </span>
          ))}
        </span>
        <span className="studio__keys" aria-hidden="true">
          Keys <kbd>1</kbd>–<kbd>4</kbd>
        </span>
      </p>
    </div>
  )
}

/* AI: a detection box on the face, a scan line, an attention reticle that
   follows the pointer and a prompt that types questions about me. */
function AiLayer() {
  return (
    <div className="layer layer--ai swap" data-mode="ai">
      <div className="detect" aria-hidden="true">
        <span className="detect__tag">ai_engineer 0.99</span>
      </div>
      <span className="scanline" aria-hidden="true" />
      <span className="attention" aria-hidden="true">
        <span className="attention__label">attention</span>
      </span>
      <div className="prompt" data-chat aria-label="Questions and answers about my work">
        {chat.map((item) => (
          <p className="prompt__pair" key={item.ask}>
            <span className="prompt__ask">
              <span aria-hidden="true">&gt; </span>
              <span className="prompt__text">{item.ask}</span>
            </span>
            <span className="prompt__answer">{item.answer}</span>
          </p>
        ))}
      </div>
    </div>
  )
}

/* Trading: a demo candlestick feed over the dimmed photo, a Level-2 depth
   ladder and a crosshair readout. Clearly labelled as not market data. */
function TradingLayer() {
  const candles = seedCandles(11, TICKER.count)
  const { bars, lastY, lo, hi, y } = layout(candles)
  const last = candles[candles.length - 1]
  const change = ((last.close - candles[0].open) / candles[0].open) * 100
  const ticks = [hi, (hi + lo) / 2, lo].map((v) => ({ v, y: y(v) }))
  const depth = [62, 48, 74, 36, 54, 70, 44, 80, 58, 40]

  return (
    <div className="layer layer--trading swap" data-mode="trading">
      <div className="quote">
        <p className="quote__sym">SIM-INDEX</p>
        <p className="quote__px" data-quote-price>
          {formatPrice(last.close)}
        </p>
        <p className={change >= 0 ? 'quote__chg is-up' : 'quote__chg is-down'} data-quote-change>
          {change >= 0 ? '+' : ''}
          {change.toFixed(2)}%
        </p>
      </div>

      <ul className="ladder" aria-hidden="true">
        {depth.map((w, i) => (
          <li className={i < 5 ? 'ladder__ask' : 'ladder__bid'} key={i}>
            <span className={`ladder__bar w${i}`} data-depth />
          </li>
        ))}
      </ul>

      <svg
        className="chart"
        viewBox={`0 0 ${TICKER.width} ${TICKER.height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label="Simulated intraday candlestick chart"
        data-chart
        data-candles={JSON.stringify(candles)}
      >
        {ticks.map((t) => (
          <line className="chart__grid" key={t.v} x1="0" x2={TICKER.width} y1={t.y} y2={t.y} />
        ))}
        <line className="chart__last" x1="0" x2={TICKER.width} y1={lastY} y2={lastY} />
        {bars.map((bar, i) => (
          <g className={bar.up ? 'candle is-up' : 'candle is-down'} key={i}>
            <line x1={bar.cx} x2={bar.cx} y1={bar.wickTop} y2={bar.wickBottom} />
            <rect x={bar.x} y={bar.top} width={bar.w} height={bar.h} />
          </g>
        ))}
        <line className="chart__cross" x1="0" x2="0" y1="0" y2={TICKER.height} />
      </svg>

      <p className="chart__readout" data-chart-readout>
        Demo feed, not market data
      </p>
    </div>
  )
}

/* Video: the photo becomes the viewer. Nine frames of the portrait play on a
   timeline; moving across the canvas scrubs them. */
function VideoLayer() {
  return (
    <div className="layer layer--video swap" data-mode="video" aria-hidden="true">
      <div className="scrub" />
      <span className="safe" />
      <span className="thirds" />
      <p className="viewer__rec">
        <i /> REC
      </p>
      <p className="viewer__tc" data-timecode>
        00:00:00:00
      </p>
      <div className="tracks">
        <div className="tracks__v">
          {Array.from({ length: 9 }, (_, i) => (
            <span className={`thumb f${i}`} key={i} />
          ))}
        </div>
        <svg className="tracks__a" viewBox="0 0 180 16" preserveAspectRatio="none">
          <path d="M0 8 L4 4 L8 12 L12 2 L16 11 L20 6 L24 13 L28 3 L32 10 L36 5 L40 12 L44 7 L48 14 L52 2 L56 9 L60 6 L64 12 L68 4 L72 10 L76 3 L80 13 L84 6 L88 11 L92 5 L96 12 L100 3 L104 9 L108 7 L112 13 L116 4 L120 10 L124 6 L128 12 L132 3 L136 11 L140 5 L144 9 L148 7 L152 12 L156 4 L160 10 L164 6 L168 11 L172 5 L176 9 L180 8" />
        </svg>
        <span className="playhead" />
      </div>
    </div>
  )
}

/* Design: a design-tool selection on the photo with rulers, pointer guides,
   a type specimen and swatches that recolour the selection. */
function DesignLayer() {
  return (
    <div className="layer layer--design swap" data-mode="design">
      <span className="ruler ruler--x" aria-hidden="true">
        {[0, 100, 200, 300].map((n) => (
          <i className={`ruler__n n${n}`} key={n}>
            {n}
          </i>
        ))}
      </span>
      <span className="ruler ruler--y" aria-hidden="true" />
      <span className="guide guide--x" aria-hidden="true" />
      <span className="guide guide--y" aria-hidden="true" />
      <span className="cursor-xy" aria-hidden="true" data-xy>
        X 194 Y 150
      </span>

      <div className="select" aria-hidden="true">
        <span className="select__name">Frame / Vignesh</span>
        {['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map((h) => (
          <i className={`handle handle--${h}`} key={h} />
        ))}
        <span className="select__size">310 × 310</span>
      </div>

      <div className="specimen" aria-hidden="true">
        <span className="specimen__aa">Aa</span>
        <span className="specimen__name">Fraunces, Inter</span>
      </div>

      <div className="swatches" role="group" aria-label="Selection colour">
        {swatches.map((s, i) => (
          <button
            type="button"
            className={`swatch s${i}`}
            data-swatch={s.hex}
            aria-pressed={i === 0 ? 'true' : 'false'}
            aria-label={`${s.name} ${s.hex}`}
            key={s.hex}
          >
            <span className="swatch__hex">{s.hex}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
