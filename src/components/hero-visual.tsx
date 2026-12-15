export default function HeroVisual({ showAnnotations = true }: { showAnnotations?: boolean }) {
  return (
    <div className="hero-visual" data-hero-visual aria-hidden="true">
      <div className="hero-visual__fallback">
        <img className="hero-visual__fallback-art" src="/hero-signal-fallback.svg" alt="A measured terrain represented as a steel-toned point cloud" width={1200} height={900} />
      </div>
      <canvas className="signal-canvas" data-signal-canvas />
      {showAnnotations ? (
        <>
          <span className="hero-visual__label hero-visual__label--top">
            Signal scan / 01
          </span>
          <span className="hero-visual__label hero-visual__label--side">
            Research<br />Position<br />Meaning
          </span>
          <span className="hero-visual__label hero-visual__label--bottom">
            Signal / noise
          </span>
          <span className="hero-visual__label hero-visual__label--touch">
            Move to inspect
          </span>
        </>
      ) : null}
    </div>
  );
}
