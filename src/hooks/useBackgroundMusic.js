import { useCallback, useEffect, useRef } from 'react'

export function useBackgroundMusic(src, { volume = 0.5 } = {}) {
  const audioRef = useRef(null)
  const fadeFrameRef = useRef(0)

  const fadeTo = useCallback((target, duration = 2400) => {
    const audio = audioRef.current
    if (!audio) return

    cancelAnimationFrame(fadeFrameRef.current)

    const startVolume = audio.volume
    const startTime = performance.now()
    const clampedTarget = Math.min(1, Math.max(0, target))

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      audio.volume = Math.min(
        1,
        Math.max(0, startVolume + (clampedTarget - startVolume) * eased),
      )

      if (progress < 1) {
        fadeFrameRef.current = requestAnimationFrame(step)
      }
    }

    fadeFrameRef.current = requestAnimationFrame(step)
  }, [])

  const ensurePlaying = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      try {
        await audio.play()
      } catch {
        return
      }
    }

    fadeTo(volume, 3200)
  }, [fadeTo, volume])

  useEffect(() => {
    const audio = new Audio(src)
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = 0
    audioRef.current = audio

    void ensurePlaying()

    const events = ['pointerdown', 'touchstart', 'keydown']
    const unlock = () => {
      void ensurePlaying()
      events.forEach((eventName) => {
        window.removeEventListener(eventName, unlock)
      })
    }

    events.forEach((eventName) => {
      window.addEventListener(eventName, unlock, { passive: true })
    })

    const handleVisibility = () => {
      if (document.hidden) {
        fadeTo(0, 700)
      } else {
        void ensurePlaying()
      }
    }

    const handleVideoPlay = () => {
      cancelAnimationFrame(fadeFrameRef.current)
      fadeTo(0, 500)
    }

    const handleVideoStop = () => {
      void ensurePlaying()
    }

    const handlePageHide = () => {
      cancelAnimationFrame(fadeFrameRef.current)
      fadeTo(0, 300)
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pagehide', handlePageHide)
    window.addEventListener('birthday:video-play', handleVideoPlay)
    window.addEventListener('birthday:video-stop', handleVideoStop)

    return () => {
      events.forEach((eventName) => {
        window.removeEventListener(eventName, unlock)
      })
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('pagehide', handlePageHide)
      window.removeEventListener('birthday:video-play', handleVideoPlay)
      window.removeEventListener('birthday:video-stop', handleVideoStop)
      cancelAnimationFrame(fadeFrameRef.current)
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }
  }, [src, ensurePlaying, fadeTo])

  return { ensurePlaying }
}
