type HeroVisualProps = {
  variant?: "home" | "blog";
};

export default function HeroVisual({ variant = "home" }: HeroVisualProps) {
  return (
    <div className="hero-visual" data-hero-visual={variant} aria-hidden="true">
      <div className="hero-visual__fallback">
        <img className="hero-visual__fallback-art" src="/hero-signal-fallback.svg" alt="Point-cloud sculpture of a folded signal ribbon" width={1200} height={900} />
      </div>
      <canvas className="signal-canvas" data-signal-canvas />
    </div>
  );
}
