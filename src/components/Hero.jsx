import { links, profile } from '../content.js'

const socials = [links.github, links.linkedin, links.x, links.youtube]

export default function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero__layout">
        <div className="hero__text">
          <p className="hero__eyebrow">{profile.headline}</p>

          <h1 className="hero__title" id="hero-title">
            {profile.hero.lead}
            <em className="hero__accent">{profile.hero.accent}</em>
            {profile.hero.end}
          </h1>

          <p className="hero__intro">{profile.intro}</p>

          <div className="hero__meta">
            <p className="hero__location">{profile.location}</p>
            <ul className="chips" aria-label="Elsewhere">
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
              <li>
                <a className="chip chip--ink" href={`mailto:${links.email}`}>
                  Email me
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* A square photo taped to the pad. Animated portrait; visitors who
            prefer reduced motion get the first frame as a still. */}
        <figure className="photo">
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
      </div>
    </section>
  )
}
