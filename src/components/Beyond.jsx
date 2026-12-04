import { beyond } from '../content.js'
import Section from './Section.jsx'

// Three loose notes on the desk rather than one sheet.
export default function Beyond() {
  return (
    <Section
      id="beyond"
      index="07"
      label="Off the Clock"
      note="the fun bits"
      sheet={false}
    >
      <ul className="notecards">
        {beyond.map((item) => {
          const external = item.link && item.link.href.startsWith('http')
          return (
            <li className="notecard" key={item.title} data-reveal>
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
