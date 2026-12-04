// A section is a page of the scratch pad: a label (with a handwritten aside)
// in the left rail, and the content pinned to a paper sheet on the right.
// `tape` picks the colour of the tape strip holding the sheet down. Pass
// `sheet={false}` when the children bring their own sheets (projects).
export default function Section({
  id,
  index,
  label,
  note,
  tape = 'lilac',
  sheet = true,
  children,
}) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-label`}>
      <div className="container">
        <div className="grid">
          <div className="rail">
            <h2 className="label" id={`${id}-label`}>
              <span className="label__index" aria-hidden="true">
                {index}
              </span>
              {label}
            </h2>
            {note && (
              <p className="scribble" aria-hidden="true">
                {note}
              </p>
            )}
          </div>
          {sheet ? (
            <div className={`sheet tape--${tape}`} data-reveal>
              {children}
            </div>
          ) : (
            <div className="sheets">{children}</div>
          )}
        </div>
      </div>
    </section>
  )
}
