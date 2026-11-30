import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { introCopy, recipient } from '../data/content'
import CinematicScene from './CinematicScene'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

function Intro({ onOpen, onComplete }) {
  const [stage, setStage] = useState('idle')
  const timersRef = useRef([])
  const reducedMotion = usePrefersReducedMotion()

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => clearTimeout(timer))
    },
    [],
  )

  const handleOpen = () => {
    if (stage !== 'idle') return

    onOpen()
    setStage('glow')

    const speed = reducedMotion ? 0.55 : 1
    timersRef.current = [
      setTimeout(() => setStage('burst'), 850 * speed),
      setTimeout(() => setStage('leaving'), 2100 * speed),
      setTimeout(onComplete, 3000 * speed),
    ]
  }

  return (
    <motion.div
      className={`intro intro--${stage}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: stage === 'leaving' ? 0 : 1 }}
      transition={{ duration: stage === 'leaving' ? 0.9 : 1.2 }}
    >
      <div className="intro__scene">
        <CinematicScene mode="intro" stage={stage} active />
      </div>

      <div className="intro__vignette" aria-hidden="true" />

      <div className="intro__content">
        <div className="intro__top">
          <motion.p
            className="eyebrow intro__eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            <span className="eyebrow__line" aria-hidden="true" />
            {introCopy.eyebrow}
            <span className="eyebrow__line" aria-hidden="true" />
          </motion.p>

          <motion.h1
            className="intro__headline"
            initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.2, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {introCopy.headline}
          </motion.h1>

          <motion.div
            className="intro__name-wrap"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.4, delay: 1.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="intro__name-label">for</span>
            <span className="intro__name">{recipient.name}</span>
          </motion.div>
        </div>

        <motion.div
          className="intro__bottom"
          initial={{ opacity: 0, y: 18 }}
          animate={{
            opacity: stage === 'idle' ? 1 : 0,
            y: stage === 'idle' ? 0 : 22,
          }}
          transition={{ duration: 0.7, delay: stage === 'idle' ? 1.7 : 0 }}
        >
          <button
            type="button"
            className="button button--primary intro__button"
            onClick={handleOpen}
          >
            {introCopy.button}
            <span className="intro__button-heart" aria-hidden="true">
              ♡
            </span>
          </button>
          <p className="intro__sound-note">
            <span aria-hidden="true">♪</span> Best experienced with sound on
          </p>
        </motion.div>
      </div>

      {stage === 'burst' && (
        <motion.div
          className="intro__flash"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: [0, 0.5, 0], scale: 1.35 }}
          transition={{ duration: 1.25, ease: 'easeOut' }}
          aria-hidden="true"
        />
      )}
    </motion.div>
  )
}

export default Intro
