import Reveal from './Reveal'

function SectionHeading({ id, eyebrow, title, description }) {
  return (
    <div className="section-heading">
      {eyebrow && (
        <Reveal>
          <p className="eyebrow section-heading__eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            {eyebrow}
            <span className="eyebrow__line" aria-hidden="true" />
          </p>
        </Reveal>
      )}

      <Reveal delay={0.08}>
        <h2 className="section-heading__title" id={id}>
          {title}
        </h2>
      </Reveal>

      {description && (
        <Reveal delay={0.16}>
          <p className="section-heading__detail">{description}</p>
        </Reveal>
      )}
    </div>
  )
}

export default SectionHeading
