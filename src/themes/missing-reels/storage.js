const STORAGE_KEY = 'gandhaar_2027_missing_reels_v1';

export const DEFAULT_STATE = {
  introComplete: false,
  visitorName: '',
  unlocked: {
    day1: false,
    day2: false,
    day3: false,
  },
  fourthUnlocked: false,
  selectedCharacters: {
    day1: null,
    day2: null,
    day3: null,
  },
  royalLook: {
    head: 'crown',
    neck: 'necklace',
    outfit: 'saree',
    accessory: 'fan',
  },
};

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      unlocked: { ...DEFAULT_STATE.unlocked, ...(parsed?.unlocked || {}) },
      selectedCharacters: {
        ...DEFAULT_STATE.selectedCharacters,
        ...(parsed?.selectedCharacters || {}),
      },
      royalLook: { ...DEFAULT_STATE.royalLook, ...(parsed?.royalLook || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveProgress(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or storage blocks
  }
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
