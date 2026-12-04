import { beyond } from '../content.js'
import Section from './Section.jsx'

// Three loose notes on the desk, each with a small drawing of the thing.
export default function Beyond() {
  return (
    <Section id="beyond" label="Off the Clock" note="the fun bits" sheet={false}>
      <ul className="notecards">
        {beyond.map((item) => {
          const external = item.link && item.link.href.startsWith('http')
          const Art = art[item.title]
          return (
            <li className="notecard" key={item.title} data-reveal>
              {Art && <Art />}
              <h3 className="notecard__title">{item.title}</h3>
              <p className="notecard__text">
                {item.text}
                {item.link && (
                  <a
                    className="link"
                    href={item.link.href}
                    {...(external
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                  >
                    {item.link.label}
                  </a>
                )}
                {item.after}
              </p>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

// An editing timeline: three tracks of clips and a playhead that sweeps.
function EditArt() {
  return (
    <svg className="art art--edit" viewBox="0 0 220 92" aria-hidden="true">
      <rect className="art__panel" x="0" y="0" width="220" height="92" rx="6" />
      <text className="art__tc" x="10" y="16">
        00:01:03
      </text>
      <g className="art__ruler">
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={10 + i * 20} x2={10 + i * 20} y1="22" y2={i % 2 ? 25 : 28} />
        ))}
      </g>
      <rect className="art__clip art__clip--a" x="10" y="34" width="70" height="14" rx="3" />
      <rect className="art__clip art__clip--b" x="84" y="34" width="54" height="14" rx="3" />
      <rect className="art__clip art__clip--a" x="142" y="34" width="68" height="14" rx="3" />
      <rect className="art__clip art__clip--c" x="30" y="52" width="96" height="14" rx="3" />
      <rect className="art__clip art__clip--c" x="132" y="52" width="40" height="14" rx="3" />
      <path
        className="art__audio"
        d="M10 78 l4 -6 l4 10 l4 -12 l4 9 l4 -5 l4 7 l4 -10 l4 8 l4 -4 l4 6 l4 -9 l4 11 l4 -7 l4 5 l4 -8 l4 6 l4 -3 l4 9 l4 -11 l4 7 l4 -5 l4 8 l4 -6 l4 4 l4 -9 l4 10 l4 -6 l4 5 l4 -7 l4 9 l4 -4 l4 6 l4 -8 l4 5 l4 -3 l4 7 l4 -6 l4 4 l4 -5 l4 8 l4 -4 l4 3 l4 -5 l4 6 l4 -2 l4 0"
      />
      <g className="art__playhead">
        <line x1="60" x2="60" y1="22" y2="88" />
        <path d="M55 22 h10 l-5 6 z" />
      </g>
    </svg>
  )
}

// A few candles and a private P&L line.
function TradeArt() {
  const candles = [
    [16, 50, 62, 40, 70, 1],
    [32, 44, 56, 36, 64, 1],
    [48, 40, 50, 32, 58, 0],
    [64, 46, 58, 40, 66, 1],
    [80, 38, 50, 30, 56, 1],
    [96, 34, 44, 26, 52, 0],
    [112, 40, 52, 34, 60, 1],
    [128, 30, 42, 24, 48, 1],
    [144, 26, 36, 20, 44, 0],
    [160, 30, 40, 24, 46, 1],
    [176, 22, 34, 16, 40, 1],
  ]
  return (
    <svg className="art art--trade" viewBox="0 0 220 92" aria-hidden="true">
      <rect className="art__panel" x="0" y="0" width="220" height="92" rx="6" />
      {[24, 44, 64].map((y) => (
        <line key={y} className="art__grid" x1="8" x2="212" y1={y} y2={y} />
      ))}
      {candles.map(([x, top, bottom, high, low, up]) => (
        <g key={x} className={up ? 'art__candle is-up' : 'art__candle is-down'}>
          <line x1={x} x2={x} y1={high} y2={low} />
          <rect x={x - 4} y={top} width="8" height={bottom - top} rx="1" />
        </g>
      ))}
      <g className="art__lock">
        <rect x="188" y="62" width="22" height="20" rx="4" />
        <path d="M193 62 v-4 a6 6 0 0 1 12 0 v4" />
      </g>
      <text className="art__tc" x="10" y="84">
        P&amp;L: private
      </text>
    </svg>
  )
}

// A dotted route between pins with a compass that turns on hover.
function ExploreArt() {
  return (
    <svg className="art art--explore" viewBox="0 0 220 92" aria-hidden="true">
      <rect className="art__panel" x="0" y="0" width="220" height="92" rx="6" />
      <path
        className="art__route"
        d="M18 72 C 50 20, 80 86, 112 44 S 170 18, 196 30"
      />
      <circle className="art__stop" cx="18" cy="72" r="4" />
      <circle className="art__stop" cx="112" cy="44" r="4" />
      <circle className="art__stop art__stop--next" cx="196" cy="30" r="5" />
      <g className="art__compass">
        <circle cx="186" cy="70" r="13" />
        <path d="M186 59 l4 11 l-4 11 l-4 -11 z" />
      </g>
    </svg>
  )
}

const art = {
  'Video editing': EditArt,
  Trading: TradeArt,
  Exploring: ExploreArt,
}
