import { links, profile } from '../content.js'
import Section from './Section.jsx'

const socials = [links.github, links.linkedin, links.x, links.youtube]

export default function Contact() {
  return (
    <Section id="contact" index="08" label="Contact" note="say hi!" sheet={false}>
      <div className="sheet sheet--ink tape--peach" data-reveal>
        <h3 className="contact__statement">
          Interested in building <em>serious</em> AI systems?
        </h3>

        <p className="contact__body">
          I am based in {profile.location}, and open to conversations about
          production GenAI, agentic systems and LLM infrastructure.
        </p>

        <a className="contact__email" href={`mailto:${links.email}`}>
          {links.email}
        </a>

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
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
