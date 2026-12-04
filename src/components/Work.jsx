import { currentRole, openTo, timeline } from '../content.js'
import Section from './Section.jsx'

// Experience as a timeline, oldest first, ending at the role I'm in now. The
// line fills as you scroll; the "now" dot pulses.
export default function Work() {
  return (
    <Section id="work" label="Experience" note="how I got here" sheet={false}>
      <ol className="timeline" data-timeline>
        {timeline.map((item) =>
          item.current ? (
            <li className="tl tl--now" key="now">
              <span className="tl__dot" aria-hidden="true" />
              <p className="tl__when">
                {item.when} – now
                <span className="tl__here" aria-hidden="true">
                  you are here
                </span>
              </p>
              <CurrentRole />
            </li>
          ) : (
            <li className="tl" key={item.title}>
              <span className="tl__dot" aria-hidden="true" />
              <p className="tl__when">{item.when}</p>
              <div className="tl__card" data-reveal>
                <h3 className="tl__title">{item.title}</h3>
                <p className="tl__place">{item.place}</p>
                {item.note && <p className="tl__note">{item.note}</p>}
              </div>
            </li>
          )
        )}
        <li className="tl tl--next">
          <span className="tl__dot" aria-hidden="true" />
          <p className="tl__when">Next</p>
          <p className="tl__next">
            Open to AI/ML roles in {openTo.slice(0, 2).join(' and ')}, and to
            remote work with teams across India.
          </p>
        </li>
      </ol>
    </Section>
  )
}

function CurrentRole() {
  const { learning } = currentRole
  const highlightCount = currentRole.highlights.length

  return (
    <article className="sheet entry tape--sky" data-reveal>
      <div className="entry__head">
        <h3 className="entry__role">
          {currentRole.role},{' '}
          <a
            className="entry__company entry__company--link"
            href={currentRole.companyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {currentRole.company}
          </a>
        </h3>
        <p className="entry__period">
          {currentRole.period}
          <span className="tenure" data-since="2025-11" />
        </p>
      </div>

      <p className="entry__summary">{currentRole.summary}</p>

      <ol className="notes">
        {currentRole.highlights.map((highlight, i) => (
          <li key={highlight}>
            <span className="notes__index" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="notes__text">{highlight}</p>
          </li>
        ))}
        <li>
          <span className="notes__index" aria-hidden="true">
            {String(highlightCount + 1).padStart(2, '0')}
          </span>
          <p className="notes__text">
            {learning.before}
            <a
              className="link"
              href={learning.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {learning.linkText}
            </a>
            {learning.after}
          </p>
        </li>
      </ol>

      <ul className="tags" aria-label="Focus areas">
        {currentRole.focus.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div className="lessons">
        <h4 className="lessons__title">
          What MDN taught me <span>(the fun part)</span>
        </h4>
        <ul className="lessons__list">
          {currentRole.lessons.map((lesson) => (
            <li key={lesson}>
              <span className="lessons__arrow" aria-hidden="true">
                →
              </span>
              <p>{lesson}</p>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
