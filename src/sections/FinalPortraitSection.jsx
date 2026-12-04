import { useRef } from 'react'
import { useInView } from 'framer-motion'
import AmbientPetals from '../components/AmbientPetals'
import DronePortraitScene from '../components/DronePortraitScene'
import { useSessionPortrait } from '../utils/portraitSession'

function FinalPortraitSection() {
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef, { amount: 0.3, once: true })
  const activeInView = useInView(sectionRef, { amount: 0.05 })
  const session = useSessionPortrait()
  const portrait = session?.portrait ?? null
  const started = inView && Boolean(portrait)

  return (
    <section
      className="final-portrait-section"
      id="final-portrait"
      ref={sectionRef}
      aria-labelledby="final-portrait-title"
    >
      <div className="final-portrait-section__backdrop" aria-hidden="true" />
      <AmbientPetals count={10} className="final-portrait-section__petals" />
      <span className="portrait-ring portrait-ring--one" aria-hidden="true" />
      <span className="portrait-ring portrait-ring--two" aria-hidden="true" />

      <div className="final-portrait-section__scene">
        {!portrait && (
          <div className="final-portrait-section__fallback">
            <span className="final-portrait-section__heart" aria-hidden="true">
              ♥
            </span>
            <p className="final-portrait-section__fallback-copy">
              This last portrait is still finding its way to you.
            </p>
          </div>
        )}

        {portrait && (
          <DronePortraitScene
            portrait={portrait}
            start={started}
            active={activeInView}
            formationDuration={2200}
            portraitOffsetY={-0.6}
          />
        )}
      </div>

      <div className="final-portrait-section__vignette" aria-hidden="true" />

      <div className="final-portrait-section__overlay">
        <p className="eyebrow final-portrait-section__eyebrow">
          <span className="eyebrow__line" aria-hidden="true" />
          One last look
          <span className="eyebrow__line" aria-hidden="true" />
        </p>
        <h2 className="final-portrait-section__title" id="final-portrait-title">
          <span className="final-portrait-section__title-kicker">
            Happy Birthday,
          </span>
          <span className="final-portrait-section__title-name">My Love</span>
        </h2>
      </div>
    </section>
  )
}

export default FinalPortraitSection
