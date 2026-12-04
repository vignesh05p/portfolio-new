import { stack } from '../content.js'
import Section from './Section.jsx'

export default function Stack() {
  return (
    <Section
      id="stack"
      index="04"
      label="Technical Skills"
      note="daily drivers"
      tape="mint"
    >
      <div className="cards">
        {stack.map((row) => (
          <div className="card" key={row.group}>
            <h3 className="card__title">{row.group}</h3>
            <ul className="pills">
              {row.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
