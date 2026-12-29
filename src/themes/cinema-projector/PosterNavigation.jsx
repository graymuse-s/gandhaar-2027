import { CHAPTERS, getChapterIndex } from './chapters.js';

// Subtle, minimal poster browsing controls shown ONLY after all 3 chapters are unlocked.
export default function PosterNavigation({
  activeChapterId,
  onPrev,
  onNext,
}) {
  const idx = getChapterIndex(activeChapterId);
  const total = CHAPTERS.length;
  const canPrev = idx > 0;
  const canNext = idx < total - 1;

  return (
    <nav className="cp2-browse-nav" aria-label="Chapter poster navigation">
      <button
        type="button"
        className="cp2-browse-btn"
        disabled={!canPrev}
        onClick={onPrev}
        aria-label="Previous day poster"
      >
        <span aria-hidden="true">←</span>
        <span>PREVIOUS</span>
      </button>

      <span className="cp2-browse-counter" aria-live="polite">
        DAY {idx + 1} OF {total}
      </span>

      <button
        type="button"
        className="cp2-browse-btn"
        disabled={!canNext}
        onClick={onNext}
        aria-label="Next day poster"
      >
        <span>NEXT</span>
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}
