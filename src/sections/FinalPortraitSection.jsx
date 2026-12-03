import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import AmbientPetals from '../components/AmbientPetals'
import DronePortraitScene from '../components/DronePortraitScene'
import { loadPortraitFile } from '../utils/portraitStorage'
import { useDronePortrait } from '../hooks/useDronePortrait'

function FinalPortraitSection() {
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef, { amount: 0.3, once: true })
  const activeInView = useInView(sectionRef, { amount: 0.05 })
  const [source, setSource] = useState(null)
  const [storageReady, setStorageReady] = useState(false)
  const { status, portrait } = useDronePortrait(
    source?.url ?? null,
    source?.version ?? 'final',
  )

  const started = inView && storageReady && status === 'ready'

  useEffect(() => {
    let cancelled = false

    const loadSavedPortrait = async () => {
      try {
        const file = await loadPortraitFile()

        if (cancelled || !file) return

        const url = URL.createObjectURL(file)

        if (cancelled) {
          URL.revokeObjectURL(url)
          return
        }

        setSource({
          url,
          version: `final-${file.lastModified ?? 0}-${file.size ?? 0}`,
        })
      } catch {
        // No saved image or storage is unavailable.
      } finally {
        if (!cancelled) setStorageReady(true)
      }
    }

    void loadSavedPortrait()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(
    () => () => {
      if (source?.url) URL.revokeObjectURL(source.url)
    },
    [source],
  )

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
        {(!storageReady || status === 'loading') && (
          <div className="final-portrait-section__loading" role="status">
            <span className="portrait-section__loading-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <p>Preparing your final portrait...</p>
          </div>
        )}

        {storageReady && status === 'error' && (
          <div className="final-portrait-section__fallback">
            <span className="final-portrait-section__heart" aria-hidden="true">
              ♥
            </span>
            <p className="final-portrait-section__fallback-copy">
              This last portrait is still finding its way to you.
            </p>
          </div>
        )}

        {status === 'ready' && portrait && (
          <DronePortraitScene
            portrait={portrait}
            start={started}
            active={activeInView}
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
