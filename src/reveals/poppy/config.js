export const TARGET_CATCHES = 20;

export const DEFAULT_STAR = {
  name: 'STAR REVEAL',
  role: 'Gandhaar 2027 · Special Screening',
  photo: '', // Supplied dynamically by Gandhaar Star Lineup / caller props
};

export const POPPY_STORAGE_KEY = 'gandhaar_poppy_reveal_seen_v1';

export const STAGES = [
  {
    id: 1,
    threshold: 5,
    segment: 'feet',
    badge: 'ACT I · GENTLE RAIN',
    message: 'Look at those happy little feet!',
    hint: 'Slide Poppy to catch the kernel babies!',
    spawnMs: 920,
    fallSpeed: 138, // logical px/sec in 400x600 playfield
    windMax: 0,
    pigeonEnabled: false,
    lightsOut: false,
    burntChance: 0,
    goldenChance: 0.08,
    butterChance: 0.06,
    chilliChance: 0,
  },
  {
    id: 2,
    threshold: 10,
    segment: 'body',
    badge: 'ACT II · PROJECTOR PANIC',
    message: "She's getting FILLED with stardom!",
    hint: 'Whoa! Projector fan is blowing!',
    spawnMs: 820,
    fallSpeed: 158,
    windMax: 72,
    pigeonEnabled: false,
    lightsOut: false,
    burntChance: 0.14,
    goldenChance: 0.09,
    butterChance: 0.1,
    chilliChance: 0.09,
  },
  {
    id: 3,
    threshold: 15,
    segment: 'shoulders',
    badge: 'ACT III · GREEDY PIGEON',
    message: 'Nothing comes between Poppy and her babies!',
    hint: 'Tap the cheeky pigeon to shoo it!',
    spawnMs: 790,
    fallSpeed: 168,
    windMax: 52,
    pigeonEnabled: true,
    lightsOut: false,
    burntChance: 0.16,
    goldenChance: 0.1,
    butterChance: 0.08,
    chilliChance: 0.11,
  },
  {
    id: 4,
    threshold: 20,
    segment: 'head',
    badge: 'ACT IV · LIGHTS OUT!',
    message: 'POPPY! POPPY! POPPY!',
    hint: 'Follow the glowing kernel babies!',
    spawnMs: 840,
    fallSpeed: 148,
    windMax: 34,
    pigeonEnabled: false,
    lightsOut: true,
    burntChance: 0.09,
    goldenChance: 0.12,
    butterChance: 0.05,
    chilliChance: 0.1,
  },
];

export const PLAYFIELD_W = 480;
export const PLAYFIELD_H = 600;
export const POPPY_BASE_Y = 532;
export const POPPY_MIN_X = 64;
export const POPPY_MAX_X = PLAYFIELD_W - 64;

export const CATCH_CHANTS = ['Wheee!', 'Pop!', 'Yay!', 'Safe!', 'Ooh!'];
export const STREAK_THRESHOLD = 3;
export const IDLE_SLEEP_MS = 3800;
export const SNEEZE_HOLD_MS = 1850;
export const WIPE_COMPLETE_PCT = 62;

export function getStageForCount(count) {
  if (count < 5) return STAGES[0];
  if (count < 10) return STAGES[1];
  if (count < 15) return STAGES[2];
  return STAGES[3];
}
