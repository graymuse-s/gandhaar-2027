import { CHAPTER_IDS, getNextLockedChapter } from './chapters.js';

// Pure in-memory session progress manager.
// Every full browser reload starts fresh from Day 1 (all three chapters locked).
// Internal navigation, component re-renders, and poster browsing within the same
// session preserve unlock state without resetting.
const LEGACY_KEYS = [
  'gandhaar_2027_cinema_projector_v3',
  'gandhaar_2027_crank_projector_v2',
  'gandhaar_2027_crank_projector_v1',
];

const VALID_IDS = new Set(CHAPTER_IDS);

function sanitizeUnlocked(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  for (const id of raw) {
    if (typeof id === 'string' && VALID_IDS.has(id)) {
      seen.add(id);
    }
  }
  const ordered = [];
  for (const id of CHAPTER_IDS) {
    if (seen.has(id)) ordered.push(id);
    else break;
  }
  return ordered;
}

export function clearLegacyPersistedProgress() {
  if (typeof window === 'undefined') return;
  try {
    LEGACY_KEYS.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage access errors safely
  }
}

export function createEmptyProgress() {
  return {
    unlockedChapters: [],
    nextChapter: CHAPTER_IDS[0],
    completed: false,
    selectedChapter: CHAPTER_IDS[0],
  };
}

export function normalizeProgress(raw) {
  if (!raw || typeof raw !== 'object') {
    return createEmptyProgress();
  }
  const unlockedChapters = sanitizeUnlocked(raw.unlockedChapters);
  const nextObj = getNextLockedChapter(unlockedChapters);
  const completed = nextObj === null && unlockedChapters.length === CHAPTER_IDS.length;
  const nextChapter = nextObj ? nextObj.id : null;
  const selectedChapter =
    typeof raw.selectedChapter === 'string' &&
    VALID_IDS.has(raw.selectedChapter) &&
    unlockedChapters.includes(raw.selectedChapter)
      ? raw.selectedChapter
      : unlockedChapters[0] || CHAPTER_IDS[0];

  return {
    unlockedChapters,
    nextChapter,
    completed,
    selectedChapter,
  };
}

// Always returns a fresh locked Day 1 progress state on full page load.
export function loadFreshSessionProgress() {
  clearLegacyPersistedProgress();
  return createEmptyProgress();
}

export function markChapterUnlocked(prevProgress, chapterId) {
  if (!VALID_IDS.has(chapterId)) return prevProgress;
  const expected = getNextLockedChapter(prevProgress.unlockedChapters);
  if (!expected || expected.id !== chapterId) {
    return normalizeProgress(prevProgress);
  }
  return normalizeProgress({
    unlockedChapters: [...prevProgress.unlockedChapters, chapterId],
    selectedChapter: chapterId,
  });
}

export function updateSelectedChapter(prevProgress, chapterId) {
  if (!prevProgress.unlockedChapters.includes(chapterId)) return prevProgress;
  if (prevProgress.selectedChapter === chapterId) return prevProgress;
  return normalizeProgress({
    ...prevProgress,
    selectedChapter: chapterId,
  });
}

export function resetProgressForDev() {
  clearLegacyPersistedProgress();
  return createEmptyProgress();
}
