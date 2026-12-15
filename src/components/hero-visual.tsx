export default function HeroVisual({ showAnnotations = true }: { showAnnotations?: boolean }) {
  return (
    <div className="hero-visual" data-hero-visual aria-hidden="true">
      <div className="hero-visual__fallback">
        <img className="hero-visual__fallback-art" src="/hero-signal-fallback.svg" alt="A conceptual terrain point cloud in steel-blue and lime" width={1200} height={900} />
      </div>
      <canvas className="signal-canvas" data-signal-canvas />
      {showAnnotations ? (
        <>
          <span className="hero-visual__label hero-visual__label--top">
            Terrain study / 01
          </span>
          <span className="hero-visual__label hero-visual__label--side">
            Research<br />Position<br />Meaning
          </span>
          <span className="hero-visual__label hero-visual__label--bottom">
            Conceptual terrain / signal study
          </span>
          <span className="hero-visual__label hero-visual__label--touch">
            Move to inspect
          </span>
        </>
      ) : null}
    </div>
  );
}
