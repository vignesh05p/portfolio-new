import {
  currentRole,
  links,
  place,
  profile,
  proof,
  roles,
  terminal,
} from '../content.js'
import { TICKER, formatPrice, layout, seedCandles } from '../ticker.js'
import Icon from './Icon.jsx'

const socials = [links.github, links.linkedin, links.x, links.youtube]
const roleIcons = {
  engineer: 'spark',
  trader: 'candles',
  builder: 'terminal',
  roots: 'pin',
}

export default function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero__layout">
        <div className="hero__text">
          <p className="now">
            <span className="now__dot" aria-hidden="true" />
            Now at{' '}
            <a
              className="now__link"
              href={currentRole.companyUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {currentRole.company}
            </a>
            , shipping production GenAI
          </p>

          <h1 className="hero__title" id="hero-title">
            {profile.hero.lead}
            <em className="hero__accent">{profile.hero.accent}</em>
            {profile.hero.end}
          </h1>

          <p className="hero__intro">{profile.intro}</p>

          <div className="roles">
            <p className="roles__hint" aria-hidden="true">
              <span className="roles__hint--hover">hover a role, the desk follows</span>
              <span className="roles__hint--touch">tap a role to light up its card</span>
            </p>
            <ul className="roles__list" aria-label="What I do">
              {roles.map((role) => (
                <li key={role.id}>
                  <button
                    type="button"
                    className="role"
                    data-focus={role.target}
                    aria-pressed="false"
                  >
                    <Icon name={roleIcons[role.id]} size={18} />
                    {role.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <ul className="socials" aria-label="Elsewhere">
            <li>
              <a className="chip chip--ink" href={`mailto:${links.email}`}>
                Email me
              </a>
            </li>
            {socials.map((item) => (
              <li key={item.href}>
                <a
                  className="chip"
                  href={item.href}
                  rel="me noreferrer"
                  target="_blank"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* The desk: a square photo, a terminal of things shipped, a trading
            tape and home base. Items drift a little with the pointer. */}
        <div className="desk" data-desk>
          <figure className="photo desk__item" data-card="photo">
            <span className="photo__tape photo__tape--left" aria-hidden="true" />
            <span className="photo__tape photo__tape--right" aria-hidden="true" />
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
                src="/vignesh-prabhu-animated.gif"
                alt={profile.portraitAlt}
                width="388"
                height="388"
                decoding="async"
              />
            </picture>
            <figcaption className="photo__note" aria-hidden="true">
              {profile.portraitNote}
            </figcaption>
          </figure>

          <TickerCard />
          <Terminal />
          <PlaceCard />
        </div>
      </div>

      <div className="container">
        <ul className="proof" data-card="proof" aria-label="Things I have built">
          {proof.map((item) => (
            <li className="proof__item" key={item.label}>
              <p className="proof__value">
                {item.prefix}
                <span data-count={item.plain ? undefined : item.value}>
                  {item.plain ? item.value : item.value.toLocaleString('en-US')}
                </span>
                {item.suffix}
              </p>
              <p className="proof__label">{item.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Terminal() {
  return (
    <div className="terminal desk__item" data-card="terminal" data-terminal>
      <div className="terminal__bar" aria-hidden="true">
        <span className="terminal__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="terminal__title">~/vignesh: shipped</span>
      </div>
      <ol className="terminal__body" aria-label="Things I have shipped">
        {terminal.map((line) => (
          <li className="terminal__entry" key={line.command}>
            <p className="terminal__cmd">
              <span className="terminal__prompt" aria-hidden="true">
                ${' '}
              </span>
              <span className="terminal__text">{line.command}</span>
            </p>
            <p className="terminal__out">
              <span aria-hidden="true">✓ </span>
              {line.output}
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}

function TickerCard() {
  const candles = seedCandles()
  const { bars, lastY } = layout(candles)
  const last = candles[candles.length - 1]
  const first = candles[0]
  const change = ((last.close - first.open) / first.open) * 100

  return (
    <div className="ticker desk__item" data-card="ticker">
      <div className="ticker__head">
        <p className="ticker__name">
          AstraTrade AI
          <span className="ticker__live" aria-hidden="true" />
        </p>
        <p className="ticker__price" data-ticker-price>
          {formatPrice(last.close)}
          <span
            className={change >= 0 ? 'ticker__chg is-up' : 'ticker__chg is-down'}
            data-ticker-change
          >
            {change >= 0 ? '+' : ''}
            {change.toFixed(2)}%
          </span>
        </p>
      </div>
      <svg
        className="ticker__chart"
        viewBox={`0 0 ${TICKER.width} ${TICKER.height}`}
        role="img"
        aria-label="Simulated intraday candlestick chart"
        data-ticker
        data-candles={JSON.stringify(candles)}
      >
        <line
          className="ticker__last"
          x1="0"
          x2={TICKER.width}
          y1={lastY}
          y2={lastY}
        />
        {bars.map((bar, i) => (
          <g className={bar.up ? 'candle is-up' : 'candle is-down'} key={i}>
            <line x1={bar.cx} x2={bar.cx} y1={bar.wickTop} y2={bar.wickBottom} />
            <rect x={bar.x} y={bar.top} width={bar.w} height={bar.h} rx="0.6" />
          </g>
        ))}
        <line className="ticker__cross" x1="0" x2="0" y1="0" y2={TICKER.height} />
      </svg>
      <p className="ticker__foot" data-ticker-readout>
        Demo tape, not market data. Hover a candle for its prices.
      </p>
    </div>
  )
}

function PlaceCard() {
  return (
    <div className="place desk__item" data-card="place">
      <svg className="place__waves" viewBox="0 0 200 28" aria-hidden="true">
        <path d="M0 10 q12 -7 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" />
        <path d="M0 20 q12 -7 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" />
      </svg>
      <p className="place__label">
        <Icon name="pin" size={16} />
        Home base
      </p>
      <p className="place__city">{place.city}</p>
      <p className="place__region">{place.region}</p>
      <p className="place__coords">{place.coords}</p>
      <p className="place__time">
        <span data-ist-clock>India Standard Time</span>
      </p>
      <p className="place__note" aria-hidden="true">
        {place.note}
      </p>
    </div>
  )
}
