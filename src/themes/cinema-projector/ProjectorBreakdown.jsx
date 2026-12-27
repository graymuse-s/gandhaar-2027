// Visual mechanical failure layer shown during the rapid breakdown phase
// right before the burning film ignites across the entire content area.
export default function ProjectorBreakdown({ chapter, active = false }) {
  if (!active) return null;

  return (
    <div
      className="cp2-breakdown-fx"
      style={{
        '--cp2-fx-primary': chapter.fire.primary,
        '--cp2-fx-secondary': chapter.fire.secondary,
        '--cp2-fx-core': chapter.fire.core,
      }}
      aria-live="assertive"
    >
      <div className="cp2-breakdown-flash" aria-hidden="true" />
      <div className="cp2-breakdown-shimmer" aria-hidden="true" />
      <div className="cp2-breakdown-badge">
        <span className="cp2-breakdown-title">FILM JAMMED</span>
        <span className="cp2-breakdown-sub">REEL IGNITING…</span>
      </div>
    </div>
  );
}
