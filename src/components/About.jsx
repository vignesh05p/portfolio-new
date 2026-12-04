import {
  about,
  achievements,
  builds,
  currentRole,
  education,
  openTo,
} from '../content.js'
import Icon from './Icon.jsx'
import IntroVideo from './IntroVideo.jsx'
import MapCoast from './MapCoast.jsx'
import Section from './Section.jsx'

// The About board: one look tells you where I live, what I do now, what I
// build, what I studied and what I do off the clock.
export default function About() {
  return (
    <Section id="about" label="About" note="the short version" sheet={false}>
      <div className="board">
        <div className="tile tile--lead tape--lilac" data-reveal>
          <p className="about__lead">{about.lead}</p>
          <p className="tile__text">
            {about.work}{' '}
            <a className="link" href="#work">
              See the timeline
            </a>
            .
          </p>
        </div>

        <div className="tile tile--map" data-reveal>
          <h3 className="tile__title">
            <Icon name="pin" size={18} />
            Home base, and where I'd work
          </h3>
          <MapCoast />
          <ul className="pills tile__pills" aria-label="Open to roles in">
            {openTo.map((city) => (
              <li key={city}>{city}</li>
            ))}
          </ul>
        </div>

        <div className="tile tile--now" data-reveal>
          <h3 className="tile__title">
            <span className="now__dot" aria-hidden="true" />
            Right now
          </h3>
          <p className="tile__big">{currentRole.role}</p>
          <p className="tile__meta">
            {currentRole.company}, since Nov 2025
            <span className="tenure" data-since="2025-11" />
          </p>
          <a className="link tile__more" href="#work">
            What I do there
          </a>
        </div>

        <div className="tile tile--builds" data-reveal>
          <h3 className="tile__title">
            <Icon name="terminal" size={18} />
            What I build
          </h3>
          <ul className="iconlist">
            {builds.map((item) => (
              <li key={item.label}>
                <span className="iconlist__icon">
                  <Icon name={item.icon} size={18} />
                </span>
                {item.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="tile tile--life" data-reveal>
          <h3 className="tile__title">
            <Icon name="compass" size={18} />
            Off the clock
          </h3>
          <ul className="iconlist">
            <li>
              <span className="iconlist__icon">
                <Icon name="film" size={18} />
              </span>
              Video editing
            </li>
            <li>
              <span className="iconlist__icon">
                <Icon name="candles" size={18} />
              </span>
              Algo trading
            </li>
            <li>
              <span className="iconlist__icon">
                <Icon name="compass" size={18} />
              </span>
              Exploring
            </li>
          </ul>
          <a className="link tile__more" href="#beyond">
            Life off the clock
          </a>
        </div>

        <div className="tile tile--study" data-reveal>
          <h3 className="tile__title">
            <Icon name="cap" size={18} />
            Studied
          </h3>
          <p className="tile__big">{education.degree}</p>
          <p className="tile__meta">
            {education.school}, {education.period}, {education.detail}
          </p>
          <ul className="wins">
            {achievements.map((item) => (
              <li key={item.detail}>
                <Icon name="trophy" size={16} />
                <span>
                  <strong>{item.title}</strong> {item.detail}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="tile tile--video" data-reveal>
          <IntroVideo />
        </div>
      </div>
    </Section>
  )
}
