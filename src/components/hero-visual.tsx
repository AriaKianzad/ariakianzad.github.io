type HeroVisualProps = {
  variant?: "home" | "blog";
};

export default function HeroVisual({ variant = "home" }: HeroVisualProps) {
  return (
    <div className="hero-visual" data-hero-visual={variant} aria-hidden="true">
      <div className="hero-visual__fallback">
        <div className="hero-visual__fallback-orbit">
          <span className="hero-visual__fallback-ring hero-visual__fallback-ring--one" />
          <span className="hero-visual__fallback-ring hero-visual__fallback-ring--two" />
          <span className="hero-visual__fallback-ring hero-visual__fallback-ring--three" />
          <span className="hero-visual__fallback-node hero-visual__fallback-node--one" />
          <span className="hero-visual__fallback-node hero-visual__fallback-node--two" />
          <span className="hero-visual__fallback-node hero-visual__fallback-node--three" />
          <span className="hero-visual__fallback-core" />
        </div>
      </div>
      <canvas className="signal-canvas" data-signal-canvas />
    </div>
  );
}
