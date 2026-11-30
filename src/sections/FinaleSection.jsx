import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import CinematicScene from '../components/CinematicScene'
import { finaleCopy } from '../data/content'

const fadeUp = {
  hidden: { opacity: 0, y: 24, filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
  },
}

function FinaleSection() {
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef, { amount: 0.2 })
  const entered = useInView(sectionRef, { once: true, amount: 0.2 })
  const [fading, setFading] = useState(false)

  useEffect(() => {
    if (!entered) return

    const timer = setTimeout(() => setFading(true), 6500)
    return () => clearTimeout(timer)
  }, [entered])

  return (
    <section
      className="finale-section"
      id="wish"
      ref={sectionRef}
      aria-labelledby="finale-title"
    >
      <div className="finale-section__scene">
        <CinematicScene
          mode="finale"
          stage="finale"
          fading={fading}
          active={inView}
        />
      </div>

      <div className="finale-section__vignette" aria-hidden="true" />

      <div className="finale-section__content">
        <div className="finale-section__top">
          <motion.p
            className="eyebrow finale-section__eyebrow"
            variants={fadeUp}
            initial="hidden"
            animate={entered ? 'visible' : 'hidden'}
          >
            <span className="eyebrow__line" aria-hidden="true" />
            The last little wish
            <span className="eyebrow__line" aria-hidden="true" />
          </motion.p>

          <motion.h2
            className="finale-section__wish"
            id="finale-title"
            variants={fadeUp}
            initial="hidden"
            animate={entered ? 'visible' : 'hidden'}
            transition={{ duration: 1.2, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {finaleCopy.wish}
          </motion.h2>
        </div>

        <div className="finale-section__bottom">
          <motion.p
            className="finale-section__blessing"
            variants={fadeUp}
            initial="hidden"
            animate={entered ? 'visible' : 'hidden'}
            transition={{ duration: 1.3, delay: 1.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {finaleCopy.blessing}
          </motion.p>

          <motion.p
            className="finale-section__closing"
            variants={fadeUp}
            initial="hidden"
            animate={entered ? 'visible' : 'hidden'}
            transition={{ duration: 1.3, delay: 3, ease: [0.22, 1, 0.36, 1] }}
          >
            {finaleCopy.closing}
          </motion.p>
        </div>
      </div>
    </section>
  )
}

export default FinaleSection
