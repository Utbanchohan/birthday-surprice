import { useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Intro from './components/Intro'
import ScrollProgress from './components/ScrollProgress'
import { recipient } from './data/content'
import { useBackgroundMusic } from './hooks/useBackgroundMusic'
import FinaleSection from './sections/FinaleSection'
import DronePortraitSection from './sections/DronePortraitSection'
import LetterSection from './sections/LetterSection'
import RevealHero from './sections/RevealHero'

function App() {
  const [introComplete, setIntroComplete] = useState(false)
  const { ensurePlaying } = useBackgroundMusic(
    '/assets/music/birthday-song.mp3',
  )

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)
    document.title = `For ${recipient.name} · ${recipient.birthday}`
  }, [])

  useEffect(() => {
    document.body.classList.toggle('intro-locked', !introComplete)
    return () => document.body.classList.remove('intro-locked')
  }, [introComplete])

  const handleOpen = useCallback(() => {
    void ensurePlaying()
  }, [ensurePlaying])

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true)
    window.scrollTo(0, 0)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress visible={introComplete} />

      <div
        className={`app ${introComplete ? 'app--ready' : ''}`}
        inert={!introComplete}
      >
        <main>
          <DronePortraitSection experienceStarted={introComplete} />
          <RevealHero started={introComplete} />
          <LetterSection />
          <FinaleSection />
        </main>

      </div>

      {!introComplete && (
        <Intro onOpen={handleOpen} onComplete={handleIntroComplete} />
      )}
    </MotionConfig>
  )
}

export default App
