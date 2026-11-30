import { motion } from 'framer-motion'
import AmbientPetals from '../components/AmbientPetals'
import BirthdayCake from '../components/BirthdayCake'
import { recipient } from '../data/content'

const container = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.14, delayChildren: 0.2 },
  },
}

const item = {
  hidden: { opacity: 0, y: 30, filter: 'blur(12px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
  },
}

const hearts = [
  { left: '8%', top: '22%', delay: 0, duration: 8, size: 14 },
  { left: '86%', top: '30%', delay: 1.4, duration: 10, size: 18 },
  { left: '16%', top: '68%', delay: 2.2, duration: 9, size: 11 },
  { left: '78%', top: '72%', delay: 0.8, duration: 11, size: 13 },
  { left: '48%', top: '16%', delay: 3.1, duration: 12, size: 10 },
]

function RevealHero({ started }) {
  return (
    <section className="reveal-hero" id="birthday" aria-labelledby="reveal-title">
      <div className="reveal-hero__backdrop" aria-hidden="true" />
      <div className="reveal-hero__frame" aria-hidden="true" />
      <AmbientPetals count={14} className="reveal-hero__petals" />

      {hearts.map((heart, index) => (
        <span
          key={index}
          className="floating-heart"
          style={{
            '--left': heart.left,
            '--top': heart.top,
            '--delay': `${heart.delay}s`,
            '--duration': `${heart.duration}s`,
            '--size': `${heart.size}px`,
          }}
          aria-hidden="true"
        >
          ♥
        </span>
      ))}

      <motion.div
        className="container reveal-hero__content"
        variants={container}
        initial="hidden"
        animate={started ? 'visible' : 'hidden'}
      >
        <motion.p className="eyebrow reveal-hero__eyebrow" variants={item}>
          <span className="eyebrow__line" aria-hidden="true" />
          A little celebration, made only for you
          <span className="eyebrow__line" aria-hidden="true" />
        </motion.p>

        <motion.h1 className="reveal-hero__title" id="reveal-title" variants={item}>
          <span className="reveal-hero__lead">Happy Birthday,</span>
          <span className="reveal-hero__name">{recipient.name}</span>
        </motion.h1>

        <motion.div className="reveal-hero__cake" variants={item}>
          <BirthdayCake />
        </motion.div>

        <motion.div className="reveal-hero__date" variants={item}>
          <span className="reveal-hero__date-line" aria-hidden="true" />
          <span>{recipient.birthday}</span>
          <span className="reveal-hero__date-line" aria-hidden="true" />
        </motion.div>

        <motion.p className="reveal-hero__subtitle" variants={item}>
          Today is special because someone as special as you came into this
          world.
        </motion.p>

        <motion.a
          className="reveal-hero__scroll"
          href="#letter"
          variants={item}
        >
          <span>Scroll gently</span>
          <span className="reveal-hero__scroll-arrow" aria-hidden="true">
            ↓
          </span>
        </motion.a>
      </motion.div>
    </section>
  )
}

export default RevealHero
