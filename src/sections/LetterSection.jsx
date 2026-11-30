import { motion } from 'framer-motion'
import AmbientPetals from '../components/AmbientPetals'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { letterParagraphs, recipient } from '../data/content'

const paragraphVariants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
  },
}

function LetterSection() {
  return (
    <section
      className="letter-section"
      id="letter"
      aria-labelledby="letter-title"
    >
      <AmbientPetals count={9} className="letter-section__petals" />
      <div className="letter-section__aura" aria-hidden="true" />

      <div className="container">
        <SectionHeading
          id="letter-title"
          eyebrow="Words I wanted you to keep"
          title="A little letter from my heart"
        />

        <Reveal className="letter-wrap" y={48} amount={0.08}>
          <article className="letter">
            <div className="letter__seal" aria-hidden="true">
              <span>♥</span>
            </div>

            <p className="letter__salutation">My dearest {recipient.name},</p>

            <div className="letter__body">
              {letterParagraphs.map((paragraph, index) => (
                <motion.p
                  key={index}
                  className="letter__paragraph"
                  variants={paragraphVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.4 }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            <div className="letter__signature">
              <span className="letter__signature-line" aria-hidden="true" />
              <p>With all my heart,</p>
              <span className="letter__signature-name">Always yours</span>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  )
}

export default LetterSection
