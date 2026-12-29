import mysteryStarsPlaceholder from '../../assets/images/star-reveal/mystery-stars-placeholder.svg';

/**
 * Single central reveal photo reference.
 * Swap the file at src/assets/images/star-reveal/mystery-stars-placeholder.svg
 * (or replace this import / pass `star.photo`) when the real star photo is ready!
 */
export const PLACEHOLDER_REVEAL_IMAGE = mysteryStarsPlaceholder;

export const RUN_DURATION_S = 44; // Brisk, exciting ~44s run + intro + big Bollywood finale ≈ 60s
export const PRACTICE_WINDOW_S = 3.2; // Safe warm-up window to test swiping left/right/up/down!
export const LANES = [-2.35, 0, 2.35];
export const TRACK_X = -6.1;
export const PLATFORM_WIDTH = 9.0;
export const PLAYER_Z = 0;

/**
 * Default unannounced Star Lineup entry.
 * `type` supports: 'solo_male' | 'solo_female' | 'duo' | 'group' | 'crew'
 * Defaults to 'crew' so the mystery reveal never assumes male or solo!
 */
export const DEFAULT_STAR = {
  name: 'STAR REVEAL',
  role: 'Gandhaar 2027 · Special Screening',
  photo: PLACEHOLDER_REVEAL_IMAGE,
  type: 'crew',
};

export const STORAGE_KEY = 'gandhaar_simran_train_seen_v1';

export const STAGES = [
  {
    id: 1,
    start: 0,
    end: 11,
    name: 'FIVE MORE MINUTES!',
    badge: '01 · ALARM PANIC',
    speed: 17.5,
    spawnInterval: 1.24,
    obstacles: ['suitcase', 'dog', 'bench', 'passenger'],
    powerups: ['cutting_chai', 'safety_pin'],
    beatAt: 2.2,
    beatId: 'overslept',
  },
  {
    id: 2,
    start: 11,
    end: 22,
    name: 'PLATFORM CHAOS',
    badge: '02 · CHAI & MOM',
    speed: 19.6,
    spawnInterval: 1.1,
    obstacles: ['chai_stall', 'cup_arch', 'table', 'flying_cup', 'passenger'],
    powerups: ['cutting_chai', 'scooter', 'wind_machine'],
    beatAt: 13.5,
    beatId: 'mom_call',
  },
  {
    id: 3,
    start: 22,
    end: 33,
    name: 'BOLLYWOOD CHAOS',
    badge: '03 · AUNTY ZONE',
    speed: 21.8,
    spawnInterval: 0.99,
    obstacles: ['aunty', 'aunty_bag', 'porter', 'cart', 'goat'],
    powerups: ['safety_pin', 'wind_machine', 'scooter'],
    beatAt: 24.5,
    beatId: 'aunty_marks',
  },
  {
    id: 4,
    start: 33,
    end: RUN_DURATION_S,
    name: 'THE TRAIN IS LEAVING!',
    badge: '04 · LAST CHANCE!',
    speed: 23.8,
    spawnInterval: 0.92,
    obstacles: ['cart', 'porter', 'goat', 'suitcase', 'passenger'],
    powerups: ['cutting_chai', 'safety_pin', 'wind_machine'],
    beatAt: 35.0,
    beatId: 'train_leaving',
  },
];

export const POWERUP_INFO = {
  cutting_chai: {
    label: 'CUTTING CHAI BOOST!',
    duration: 4.0,
    color: '#ffc845',
  },
  scooter: {
    label: 'BESTIE EXPRESS!',
    duration: 3.5,
    color: '#34d1bf',
  },
  safety_pin: {
    label: 'LEHENGA SAVED!',
    duration: 8.0,
    color: '#ffdf6b',
  },
  wind_machine: {
    label: 'HEROINE SLOW-MO!',
    duration: 3.0,
    color: '#ff70a6',
  },
};

export function inferStarType(star) {
  if (star?.type) return star.type;
  const hay = `${star?.name || ''} ${star?.role || ''}`.toLowerCase();
  if (/band|crew|troupe|collective|squad|group|boys|girls|ensemble|dance/.test(hay)) return 'crew';
  if (/duo|brothers|sisters|&|\+/.test(hay)) return 'duo';
  return 'crew'; // Gender-neutral multi-member default until specified!
}

export function getStageForTime(elapsed) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (elapsed >= STAGES[i].start) return STAGES[i];
  }
  return STAGES[0];
}
