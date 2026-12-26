export const RUN_DURATION_S = 48; // ~48s run + short intro + finale ≈ 60s total experience
export const LANES = [-2.35, 0, 2.35];
export const TRACK_X = -6.1;
export const PLATFORM_WIDTH = 9.0;
export const PLAYER_Z = 0;

export const DEFAULT_STAR = {
  name: 'STAR REVEAL',
  role: 'Gandhaar 2027 · Special Screening',
  photo: '', // Populated dynamically from existing Star Lineup data / caller props
};

export const STORAGE_KEY = 'gandhaar_last_coach_seen_v1';

export const STAGES = [
  {
    id: 1,
    start: 0,
    end: 12,
    name: 'STATION ENTRANCE',
    badge: '01 · PLATFORM 3',
    speed: 14.5,
    spawnInterval: 1.48,
    obstacles: ['suitcase', 'dog', 'bench', 'passenger'],
    powerups: ['cutting_chai', 'safety_pin'],
    beatAt: 4.5,
    beatId: 'mom_call',
  },
  {
    id: 2,
    start: 12,
    end: 24,
    name: 'CHAI LANE',
    badge: '02 · CHAI LANE',
    speed: 16.5,
    spawnInterval: 1.32,
    obstacles: ['chai_stall', 'cup_arch', 'table', 'flying_cup', 'passenger'],
    powerups: ['cutting_chai', 'scooter', 'wind_machine'],
    beatAt: 16.5,
    beatId: 'group_chat',
  },
  {
    id: 3,
    start: 24,
    end: 36,
    name: 'THE AUNTY ZONE',
    badge: '03 · AUNTY ZONE',
    speed: 18.0,
    spawnInterval: 1.24,
    obstacles: ['aunty', 'aunty_bag', 'cup_arch', 'suitcase', 'passenger'],
    powerups: ['safety_pin', 'wind_machine', 'scooter'],
    beatAt: 28.5,
    beatId: 'aunty_marks',
  },
  {
    id: 4,
    start: 36,
    end: RUN_DURATION_S,
    name: 'THE FINAL SPRINT',
    badge: '04 · FINAL SPRINT',
    speed: 20.0,
    spawnInterval: 1.15,
    obstacles: ['cart', 'porter', 'goat', 'suitcase', 'passenger'],
    powerups: ['cutting_chai', 'safety_pin', 'wind_machine'],
    beatAt: 40.5,
    beatId: 'battery_dori',
  },
];

export const POWERUP_INFO = {
  cutting_chai: {
    label: 'CUTTING CHAI POWER!',
    duration: 4.2,
    color: '#ffc845',
  },
  scooter: {
    label: 'BESTIE EXPRESS!',
    duration: 3.6,
    color: '#34d1bf',
  },
  safety_pin: {
    label: 'WARDROBE MALFUNCTION: AVOIDED!',
    duration: 8.0,
    color: '#ffdf6b',
  },
  wind_machine: {
    label: 'HEROINE MODE ACTIVATED!',
    duration: 3.2,
    color: '#ff70a6',
  },
};

export const GRAB_HOLD_MS = 2300;

export function getStageForTime(elapsed) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (elapsed >= STAGES[i].start) return STAGES[i];
  }
  return STAGES[0];
}
