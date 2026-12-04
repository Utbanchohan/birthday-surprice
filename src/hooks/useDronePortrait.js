import { useEffect, useMemo, useState } from 'react'
import {
  getPortraitParticleBudget,
  processPortrait,
} from '../utils/portraitParticles'

export function useDronePortrait(src, version = 'default', cacheKey = null) {
  const particleCount = useMemo(() => getPortraitParticleBudget(), [])
  const sourceKey = `${src ?? ''}|${version}`

  const [state, setState] = useState(() => ({
    key: sourceKey,
    status: src ? 'loading' : 'error',
    portrait: null,
    error: src ? null : 'No portrait image is available.',
  }))

  useEffect(() => {
    let cancelled = false

    const run = async () => {
      await Promise.resolve()

      if (cancelled) return

      if (!src) {
        setState({
          key: sourceKey,
          status: 'error',
          portrait: null,
          error: 'No portrait image is available.',
        })
        return
      }

      setState({
        key: sourceKey,
        status: 'loading',
        portrait: null,
        error: null,
      })

      try {
        const portrait = await processPortrait(src, {
          particleCount,
          version,
          cacheKey,
        })

        if (cancelled) return

        setState({
          key: sourceKey,
          status: 'ready',
          portrait,
          error: null,
        })
      } catch (error) {
        if (cancelled) return

        setState({
          key: sourceKey,
          status: 'error',
          portrait: null,
          error:
            error instanceof Error
              ? error.message
              : 'The portrait could not be processed.',
        })
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [src, sourceKey, version, cacheKey, particleCount])

  const isCurrent = state.key === sourceKey

  return {
    status: isCurrent ? state.status : src ? 'loading' : 'error',
    portrait: isCurrent ? state.portrait : null,
    error: isCurrent
      ? state.error
      : 'The portrait is still being prepared.',
    particleCount,
  }
}
