import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import DronePortraitScene from '../components/DronePortraitScene'
import { useDronePortrait } from '../hooks/useDronePortrait'
import { recipient } from '../data/content'
import {
  clearSessionPortrait,
  setSessionPortrait,
} from '../utils/portraitSession'
import { clearPortraitCache } from '../utils/portraitParticles'
import {
  clearPortraitFile,
  getPortraitFileKey,
  loadPortraitFile,
  savePortraitFile,
} from '../utils/portraitStorage'

const isDevelopment = import.meta.env.DEV
const isSetupMode =
  isDevelopment ||
  (typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('setup') === '1')
const acceptedTypes = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
])
const acceptedExtensions = /\.(png|jpe?g|webp)$/i

const defaultSource = {
  url: null,
  version: 'none',
  cacheKey: null,
  isUpload: false,
  name: 'No photo yet',
}

const fadeUp = {
  hidden: { opacity: 0, y: 20, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
  },
}

function DronePortraitSection({ experienceStarted = true }) {
  const sectionRef = useRef(null)
  const fileInputRef = useRef(null)
  const inView = useInView(sectionRef, { amount: 0.3, once: true })
  const activeInView = useInView(sectionRef, { amount: 0.05 })

  const [source, setSource] = useState(defaultSource)
  const [replayKey, setReplayKey] = useState(0)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [selectionError, setSelectionError] = useState('')
  const [originalPreviewFailed, setOriginalPreviewFailed] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hasCustomPortrait, setHasCustomPortrait] = useState(false)
  const [storageReady, setStorageReady] = useState(false)

  const { status, portrait, error } = useDronePortrait(
    source.url,
    source.version,
    source.cacheKey,
  )

  const started = experienceStarted && inView && status === 'ready'
  const controlsEnabled = isSetupMode

  useEffect(() => {
    if (!portrait || !source.url) return

    setSessionPortrait({
      portrait,
      url: source.url,
      version: source.version,
      cacheKey: source.cacheKey,
    })
  }, [portrait, source.url, source.version, source.cacheKey])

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

        const fileKey = getPortraitFileKey(file)

        setSource({
          url,
          version: `stored-${fileKey}`,
          cacheKey: `photo-${fileKey}`,
          isUpload: true,
          name: file.name || 'Saved portrait',
        })
        setHasCustomPortrait(true)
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

  useEffect(() => {
    if (!controlsEnabled) return undefined

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [controlsEnabled])

  useEffect(
    () => () => {
      if (source.isUpload) {
        URL.revokeObjectURL(source.url)
      }
    },
    [source],
  )

  const openFilePicker = () => {
    setSelectionError('')
    fileInputRef.current?.click()
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    const isValidType =
      acceptedTypes.has(file.type) || acceptedExtensions.test(file.name)

    if (!isValidType) {
      setSelectionError('Please choose a PNG, JPG, JPEG, or WebP image.')
      return
    }

    clearPortraitCache()

    const url = URL.createObjectURL(file)
    setSelectionError('')
    setOriginalPreviewFailed(false)
    setControlsVisible(true)
    const fileKey = getPortraitFileKey(file)

    setSource({
      url,
      version: `upload-${fileKey}-${Date.now()}`,
      cacheKey: `photo-${fileKey}`,
      isUpload: true,
      name: file.name,
    })
    setHasCustomPortrait(true)
    setReplayKey((key) => key + 1)

    void savePortraitFile(file).catch(() => {
      setSelectionError(
        'This photo will show now, but it could not be saved for next time.',
      )
    })
  }

  const handleReplay = () => {
    if (status !== 'ready') return
    setReplayKey((key) => key + 1)
  }

  const handleRemovePhoto = async () => {
    clearPortraitCache()
    clearSessionPortrait()

    try {
      await clearPortraitFile()
    } catch {
      // The photo can still be removed from this session.
    }

    setSource(defaultSource)
    setHasCustomPortrait(false)
    setOriginalPreviewFailed(false)
    setSelectionError('')
    setReplayKey((key) => key + 1)
  }

  const handleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await sectionRef.current?.requestFullscreen()
      }
    } catch {
      setSelectionError('Fullscreen is unavailable in this browser.')
    }
  }

  return (
    <section
      className="portrait-section"
      id="portrait"
      ref={sectionRef}
      aria-labelledby="portrait-title"
    >
      <div className="portrait-section__backdrop" aria-hidden="true" />
      <span className="portrait-ring portrait-ring--one" aria-hidden="true" />
      <span className="portrait-ring portrait-ring--two" aria-hidden="true" />

      <div className="portrait-section__scene">
        {status === 'loading' && (
          <div className="portrait-section__loading" role="status">
            <span className="portrait-section__loading-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <p>Gathering your portrait...</p>
          </div>
        )}

        {hasCustomPortrait && status === 'error' && (
          <div className="portrait-section__error" role="alert">
            <span className="portrait-section__error-mark" aria-hidden="true">
              ✦
            </span>
            <p className="portrait-section__error-title">
              The drone portrait could not be prepared.
            </p>
            <p className="portrait-section__error-detail">{error}</p>
            {controlsEnabled && (
              <button
                type="button"
                className="portrait-dev-button"
                onClick={openFilePicker}
              >
                Select an image
              </button>
            )}
          </div>
        )}

        {status === 'ready' && portrait && (
          <DronePortraitScene
            key={`${source.version}-${replayKey}`}
            portrait={portrait}
            start={started}
            active={experienceStarted && activeInView}
            recipientName={recipient.name}
          />
        )}
      </div>

      <div className="portrait-section__vignette" aria-hidden="true" />

      <div className="portrait-section__content">
        <div className="portrait-section__top">
          <motion.p
            className="eyebrow portrait-section__eyebrow"
            variants={fadeUp}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
          >
            <span className="eyebrow__line" aria-hidden="true" />
            A portrait written in light
            <span className="eyebrow__line" aria-hidden="true" />
          </motion.p>
        </div>

      </div>

      <h2 className="visually-hidden" id="portrait-title">
        Happy Birthday, {recipient.name}
      </h2>

      {!isDevelopment && storageReady && (!hasCustomPortrait || status === 'error') && (
        <div className="portrait-uploader">
          <span className="portrait-uploader__text">
            Upload your own photo to see yourself in the surprise
          </span>
          <button
            type="button"
            className="portrait-uploader__button"
            onClick={openFilePicker}
          >
            Upload Your Photo
          </button>
        </div>
      )}


      {!isDevelopment && storageReady && hasCustomPortrait && status === 'ready' && (
        <button
          type="button"
          className="portrait-photo-remove"
          onClick={handleRemovePhoto}
        >
          Remove photo
        </button>
      )}

      <input
        ref={fileInputRef}
        className="portrait-dev-file"
        type="file"
        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
      />

      {controlsEnabled && controlsVisible && (
        <aside
          className="portrait-dev-panel"
          aria-label="Drone portrait development preview"
        >
          <div className="portrait-dev-panel__header">
            <span className="portrait-dev-panel__eyebrow">
              Drone Portrait Lab
            </span>
            <span
              className={`portrait-dev-panel__status portrait-dev-panel__status--${status}`}
            >
              {status}
            </span>
          </div>

          <div className="portrait-dev-previews">
            <figure className="portrait-dev-preview">
              <div className="portrait-dev-preview__frame">
                {originalPreviewFailed ? (
                  <span className="portrait-dev-preview__empty">
                    No image
                  </span>
                ) : (
                  <img
                    src={source.url}
                    alt="Original portrait preview"
                    onError={() => setOriginalPreviewFailed(true)}
                  />
                )}
              </div>
              <figcaption>Original Image Preview</figcaption>
            </figure>

            <figure className="portrait-dev-preview portrait-dev-preview--live">
              <div className="portrait-dev-preview__frame">
                <span
                  className={`portrait-dev-live-dot portrait-dev-live-dot--${status}`}
                />
                <span>
                  {status === 'ready'
                    ? 'Live'
                    : status === 'loading'
                      ? 'Processing'
                      : 'Unavailable'}
                </span>
              </div>
              <figcaption>Drone Portrait Preview</figcaption>
            </figure>
          </div>

          <div className="portrait-dev-actions">
            <button
              type="button"
              className="portrait-dev-button"
              onClick={openFilePicker}
            >
              Upload Image
            </button>
            <button
              type="button"
              className="portrait-dev-button"
              onClick={openFilePicker}
            >
              Change Image
            </button>
            <button
              type="button"
              className="portrait-dev-button"
              onClick={handleReplay}
              disabled={status !== 'ready'}
            >
              Replay Animation
            </button>
            <button
              type="button"
              className="portrait-dev-button"
              onClick={handleFullscreen}
            >
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Preview'}
            </button>
            <button
              type="button"
              className="portrait-dev-button portrait-dev-button--quiet"
              onClick={() => setControlsVisible(false)}
            >
              Hide Controls
            </button>
          </div>

          {selectionError && (
            <p className="portrait-dev-message portrait-dev-message--error">
              {selectionError}
            </p>
          )}

          <p className="portrait-dev-count">
            {portrait
              ? `${portrait.count.toLocaleString()} particles`
              : 'No particles yet'}
          </p>

          <p className="portrait-dev-note">
            Saved portrait: browser storage
          </p>
        </aside>
      )}

      {controlsEnabled && !controlsVisible && (
        <button
          type="button"
          className="portrait-dev-show-controls"
          onClick={() => setControlsVisible(true)}
        >
          Show Controls
        </button>
      )}
    </section>
  )
}

export default DronePortraitSection
