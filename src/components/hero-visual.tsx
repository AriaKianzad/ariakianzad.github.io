export default function HeroVisual({ showAnnotations = true }: { showAnnotations?: boolean }) {
  return (
    <div className="hero-visual" data-hero-visual aria-hidden="true">
      <div className="hero-visual__fallback">
        <img className="hero-visual__fallback-art" src="/hero-signal-fallback.svg" alt="Static point-cloud scan of the signal object" width={1200} height={900} />
      </div>
      <canvas className="signal-canvas" data-signal-canvas />
      {showAnnotations ? (
        <>
          <span className="hero-visual__label hero-visual__label--top">
            Live signal / 01
          </span>
          <span className="hero-visual__label hero-visual__label--side">
            Research<br />Position<br />Meaning
          </span>
          <span className="hero-visual__label hero-visual__label--bottom">
            Signal / noise
          </span>
          <span className="hero-visual__label hero-visual__label--touch">
            Touch to shift the signal
          </span>
        </>
      ) : null}
    </div>
  );
}
