import { useMemo } from 'react'

function AmbientPetals({ count = 14, className = '' }) {
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const isStar = index % 4 === 0

        return {
          id: index,
          isStar,
          left: (index * 37 + 11) % 100,
          delay: (index * 1.7) % 14,
          duration: 14 + (index % 7) * 2.4,
          size: isStar ? 3 : 7 + (index % 5) * 3,
          drift: (index % 2 === 0 ? 1 : -1) * (24 + (index % 4) * 18),
          opacity: 0.16 + (index % 4) * 0.075,
          rotate: (index * 47) % 360,
        }
      }),
    [count],
  )

  return (
    <div
      className={`ambient-petals ${className}`.trim()}
      aria-hidden="true"
    >
      {petals.map((petal) => (
        <span
          key={petal.id}
          className={petal.isStar ? 'ambient-petals__star' : undefined}
          style={{
            '--left': `${petal.left}%`,
            '--delay': `${petal.delay}s`,
            '--duration': `${petal.duration}s`,
            '--size': `${petal.size}px`,
            '--drift': `${petal.drift}px`,
            '--opacity': petal.opacity,
            '--rotate': `${petal.rotate}deg`,
          }}
        />
      ))}
    </div>
  )
}

export default AmbientPetals
