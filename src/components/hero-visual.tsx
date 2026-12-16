export default function HeroVisual() {
  return (
    <div className="hero-visual" data-hero-visual aria-hidden="true">
      <div className="hero-visual__fallback">
        <img
          className="hero-visual__fallback-art"
          src="/hero-signal-fallback.svg"
          alt=""
          width={1200}
          height={900}
          decoding="async"
        />
      </div>
      <canvas className="signal-canvas" data-signal-canvas />
    </div>
  );
}
