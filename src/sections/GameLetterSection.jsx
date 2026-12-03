import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { gameQuestions, letterParagraphs, recipient } from '../data/content'
import FinalPortraitSection from './FinalPortraitSection'

const letterText = `My dearest ${recipient.name},\n\n${letterParagraphs.join('\n\n')}`
const TYPE_SPEED = 7

const cardTransition = {
  duration: 0.55,
  ease: [0.22, 1, 0.36, 1],
}

function GameLetterSection() {
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [locked, setLocked] = useState(false)
  const [envelopeVisible, setEnvelopeVisible] = useState(false)
  const [letterOpen, setLetterOpen] = useState(false)
  const [finaleVisible, setFinaleVisible] = useState(false)
  const [visibleChars, setVisibleChars] = useState(0)
  const advanceTimerRef = useRef(null)

  const question = gameQuestions[step]
  const isLastQuestion = step === gameQuestions.length - 1
  const typedComplete = visibleChars >= letterText.length

  useEffect(
    () => () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current)
    },
    [],
  )

  useEffect(() => {
    if (!letterOpen) return undefined

    const timer = setInterval(() => {
      setVisibleChars((current) => {
        if (current >= letterText.length) {
          clearInterval(timer)
          return current
        }
        return current + 1
      })
    }, TYPE_SPEED)

    return () => clearInterval(timer)
  }, [letterOpen])

  useEffect(() => {
    if (!letterOpen) return undefined

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = ''
    }
  }, [letterOpen])

  useEffect(() => {
    if (!letterOpen || !typedComplete) return undefined

    const timer = setTimeout(() => {
      setLetterOpen(false)
      setFinaleVisible(true)
    }, 3200)

    return () => clearTimeout(timer)
  }, [letterOpen, typedComplete])

  const openLetter = () => {
    setVisibleChars(0)
    setLetterOpen(true)
  }

  const handleAnswer = (answerIndex) => {
    if (locked) return

    const isCorrect = answerIndex === question.answer
    setSelected(answerIndex)
    setFeedback(isCorrect ? question.correct : question.wrong)
    setLocked(true)

    if (!isCorrect) {
      advanceTimerRef.current = setTimeout(() => {
        setSelected(null)
        setLocked(false)
      }, 1500)

      return
    }

    advanceTimerRef.current = setTimeout(() => {
      if (isLastQuestion) {
        setEnvelopeVisible(true)
      } else {
        setStep((current) => current + 1)
      }
      setSelected(null)
      setFeedback('')
      setLocked(false)
    }, 1050)
  }

  if (finaleVisible) {
    return <FinalPortraitSection />
  }

  return (
    <section className="game-section" id="game" aria-labelledby="game-title">
      <div className="game-section__aura" aria-hidden="true" />

      <div className="container game-section__inner">
        <motion.p
          className="eyebrow game-section__eyebrow"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="eyebrow__line" aria-hidden="true" />
          A little game, just for you
          <span className="eyebrow__line" aria-hidden="true" />
        </motion.p>

        <motion.h2
          className="game-section__title"
          id="game-title"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          A few little questions before your surprise
        </motion.h2>

        <motion.p
          className="game-section__note"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1, delay: 0.25 }}
        >
          Only one answer opens what comes next.
        </motion.p>

        <div className="game-stage">
          <AnimatePresence mode="wait">
            {!envelopeVisible ? (
              <motion.div
                key={step}
                className="game-card"
                initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(8px)' }}
                transition={cardTransition}
              >
                <div className="game-progress" aria-hidden="true">
                  {gameQuestions.map((_, index) => (
                    <span
                      key={index}
                      className={`game-progress__dot ${
                        index <= step ? 'is-active' : ''
                      }`}
                    />
                  ))}
                </div>

                <p className="game-card__count">
                  Question {step + 1} of {gameQuestions.length}
                </p>
                <h3 className="game-card__question">{question.question}</h3>

                <div className="game-options">
                  {question.options.map((option, index) => (
                    <button
                      key={option}
                      type="button"
                      className={`game-option ${
                        selected === index ? 'is-selected' : ''
                      }`}
                      onClick={() => handleAnswer(index)}
                      disabled={locked}
                    >
                      <span className="game-option__marker" aria-hidden="true">
                        {String.fromCharCode(65 + index)}
                      </span>
                      {option}
                    </button>
                  ))}
                </div>

                <AnimatePresence>
                  {feedback && (
                    <motion.p
                      className="game-feedback"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                    >
                      {feedback}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="envelope"
                className="game-envelope-stage"
                initial={{ opacity: 0, scale: 0.92, y: 22 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="game-envelope__kicker">A letter is waiting</p>

                <motion.button
                  type="button"
                  className="envelope"
                  onClick={openLetter}
                  aria-label="Open your birthday letter"
                  animate={{
                    y: [0, -7, 0],
                    rotate: [0, -0.8, 0.8, 0],
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <span className="envelope__back" aria-hidden="true" />
                  <span className="envelope__letter" aria-hidden="true" />
                  <span className="envelope__flap" aria-hidden="true" />
                  <span className="envelope__seal" aria-hidden="true">
                    ♥
                  </span>
                  <span className="envelope__copy">
                    <strong>For {recipient.name}</strong>
                    <small>Tap to open</small>
                  </span>
                </motion.button>

                <p className="game-envelope__hint">
                  Your birthday wish is inside
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {createPortal(
        <AnimatePresence>
          {letterOpen && (
            <motion.div
              className="letter-modal"
              role="presentation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <motion.article
                className="letter game-letter"
                role="dialog"
                aria-modal="true"
                aria-labelledby="game-letter-title"
                initial={{ opacity: 0, y: 30, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.98 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >

                <div className="letter__seal" aria-hidden="true">
                  <span>♥</span>
                </div>

                <h2 className="visually-hidden" id="game-letter-title">
                  A birthday letter for {recipient.name}
                </h2>

                <div className="letter__body">
                  <p className="letter__typed">
                    {letterText.slice(0, visibleChars)}
                    {!typedComplete && (
                      <span className="letter__cursor" aria-hidden="true" />
                    )}
                  </p>
                </div>

                <div
                  className={`letter__signature ${
                    typedComplete ? 'is-visible' : ''
                  }`}
                >
                  <span
                    className="letter__signature-line"
                    aria-hidden="true"
                  />
                  <p>With all my heart,</p>
                  <span className="letter__signature-name">Always yours</span>
                </div>
              </motion.article>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  )
}

export default GameLetterSection
