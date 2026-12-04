import { links, openTo, place } from '../content.js'
import Icon from './Icon.jsx'
import Section from './Section.jsx'

const socials = [links.github, links.linkedin, links.x, links.youtube]

export default function Contact() {
  return (
    <Section id="contact" label="Contact" note="say hi!" sheet={false}>
      <div className="sheet sheet--ink tape--sky contact" data-reveal>
        <div className="contact__main">
          <h3 className="contact__statement">
            Interested in building <em>serious</em> AI systems?
          </h3>

          <p className="contact__body">
            Write to me about production GenAI, agentic systems, LLM
            infrastructure or a role on your team.
          </p>

          <div className="contact__mail">
            <a
              className="contact__email"
              href={`mailto:${links.email}`}
              data-selectable
            >
              {links.email}
            </a>
            <button
              type="button"
              className="copy"
              data-copy={links.email}
              aria-live="polite"
            >
              <Icon name="copy" size={16} />
              <span className="copy__label">Copy</span>
            </button>
          </div>

          <ul className="chips contact__links">
            {socials.map((item) => (
              <li key={item.href}>
                <a
                  className="chip"
                  href={item.href}
                  rel="me noreferrer"
                  target="_blank"
                >
                  {item.label}
                  <Icon name="arrow" size={14} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <dl className="contact__facts">
          <div>
            <dt>Based in</dt>
            <dd>
              {place.city}, {place.region}
            </dd>
          </div>
          <div>
            <dt>Local time</dt>
            <dd>
              <span data-ist-clock>India Standard Time</span>
            </dd>
          </div>
          <div>
            <dt>Open to</dt>
            <dd>{openTo.join(', ')}</dd>
          </div>
        </dl>
      </div>
    </Section>
  )
}
