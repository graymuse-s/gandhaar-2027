import ClueSequence from './ClueSequence.jsx';

// Dynamic projection screen illuminated by the 3D projector beam,
// integrating moving 35mm celluloid film gates, main optical aperture,
// and the 3-frame chapter clue contact strip for all three days.
export default function ProjectorBeam({
  chapter,
  activeClueId,
  discoveredClues = [],
  speed = 0,
  progress = 0,
  isBreakdown = false,
}) {
  const accent = chapter.projector.accentCss;
  const beamIntensity = isBreakdown
    ? 0.88
    : progress > 0.65
      ? 0.38 + speed * 0.28
      : Math.min(0.62, 0.14 + progress * 0.3 + speed * 0.18);

  return (
    <div className="cp2-screen-stack">
      <div
        className={`cp2-screen${progress > 0.65 && !isBreakdown ? ' is-flickering' : ''}${isBreakdown ? ' is-breakdown' : ''}`}
        aria-live="polite"
      >
        {/* Subtle controlled ambient beam wash — never washes out natural prop photography */}
        <div
          className="cp2-screen-wash"
          style={{
            opacity: activeClueId ? beamIntensity * 0.45 : beamIntensity,
            background: `radial-gradient(ellipse at 28% 50%, ${accent}42 0%, ${chapter.fire.secondary}14 42%, rgba(5,4,3,0.92) 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Scrolling 35mm film-gate sprockets */}
        <div
          className={`cp2-screen-sprockets${speed > 0.03 ? ' is-moving' : ''}`}
          style={{
            opacity: 0.28 + speed * 0.42 + progress * 0.12,
            animationDuration: `${Math.max(0.18, 1.2 - speed * 0.9)}s`,
          }}
          aria-hidden="true"
        />

        {/* Fine optical film grain / vertical scratches */}
        <div
          className="cp2-screen-scratches"
          style={{ opacity: 0.06 + speed * 0.18 + progress * 0.16 }}
          aria-hidden="true"
        />

        {/* Discovered photorealistic clue object in natural lighting */}
        {!isBreakdown && activeClueId && (
          <ClueSequence
            clueId={activeClueId}
            accent={accent}
            variant="projection"
            speed={speed}
            progress={progress}
          />
        )}

        {/* Standby dark gate before visitor begins winding */}
        {!isBreakdown && !activeClueId && (
          <div className="cp2-screen-standby" aria-hidden="true">
            <span
              className="cp2-standby-pulse"
              style={{ background: accent, boxShadow: `0 0 14px ${accent}` }}
            />
            <span className="cp2-standby-label">
              {chapter.chapterLabel} · LOCKED
            </span>
          </div>
        )}
      </div>

      {/* Consistent 3-frame contact strip — reliably displays all 3 clues for Day 1, Day 2, and Day 3 */}
      <ClueSequence
        clueId={activeClueId}
        clues={chapter.clues}
        discoveredClues={discoveredClues}
        accent={accent}
        variant="strip"
        speed={speed}
        progress={progress}
      />
    </div>
  );
}
