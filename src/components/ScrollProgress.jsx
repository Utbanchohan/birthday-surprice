import { motion, useScroll, useSpring } from 'framer-motion'

function ScrollProgress({ visible }) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.3,
  })

  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX }}
      initial={false}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.6 }}
      aria-hidden="true"
    />
  )
}

export default ScrollProgress
