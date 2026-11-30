function BirthdayCake() {
  return (
    <div
      className="birthday-cake"
      role="img"
      aria-label="An animated birthday cake with a glowing candle"
    >
      <span className="birthday-cake__glow" aria-hidden="true" />
      <span
        className="birthday-cake__sparkle birthday-cake__sparkle--one"
        aria-hidden="true"
      >
        ✦
      </span>
      <span
        className="birthday-cake__sparkle birthday-cake__sparkle--two"
        aria-hidden="true"
      >
        ✦
      </span>
      <span
        className="birthday-cake__sparkle birthday-cake__sparkle--three"
        aria-hidden="true"
      >
        ✦
      </span>

      <div className="birthday-cake__assembly" aria-hidden="true">
        <div className="birthday-cake__candle">
          <span className="birthday-cake__flame" />
          <span className="birthday-cake__wick" />
        </div>

        <div className="birthday-cake__tier birthday-cake__tier--top">
          <span className="birthday-cake__icing" />
        </div>

        <div className="birthday-cake__tier birthday-cake__tier--bottom">
          <span className="birthday-cake__icing" />
        </div>

        <span className="birthday-cake__plate" />
      </div>
    </div>
  )
}

export default BirthdayCake
