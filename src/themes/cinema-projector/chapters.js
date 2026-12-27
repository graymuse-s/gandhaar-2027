import glassesImg from '../../assets/clues/glasses.jpg';
import broomImg from '../../assets/clues/broom.jpg';
import ankletImg from '../../assets/clues/anklet.jpg';
import trainImg from '../../assets/clues/train.jpg';
import bowlerImg from '../../assets/clues/bowler.jpg';
import heartshadesImg from '../../assets/clues/heartshades.jpg';
import slipperImg from '../../assets/clues/slipper.jpg';
import crownImg from '../../assets/clues/crown.jpg';
import chandelierImg from '../../assets/clues/chandelier.jpg';

export const CLUE_CATALOG = {
  glasses: {
    id: 'glasses',
    src: glassesImg,
    alt: 'Round vintage spectacles with glass reflections',
    label: 'Round Spectacles',
  },
  broom: {
    id: 'broom',
    src: broomImg,
    alt: 'Detailed wooden broom with individual bristles',
    label: 'Wooden Broom',
  },
  anklet: {
    id: 'anklet',
    src: ankletImg,
    alt: 'Ghost-themed silver anklet with realistic metallic detailing',
    label: 'Silver Anklet',
  },
  train: {
    id: 'train',
    src: trainImg,
    alt: 'Vintage miniature steam train locomotive with metallic wheels and sparks',
    label: 'Miniature Train',
  },
  bowler: {
    id: 'bowler',
    src: bowlerImg,
    alt: 'Classic bowler hat paired with a wooden cane',
    label: 'Bowler Hat & Cane',
  },
  heartshades: {
    id: 'heartshades',
    src: heartshadesImg,
    alt: 'Reflective heart-shaped sunglasses catching warm spotlight',
    label: 'Heart Sunglasses',
  },
  slipper: {
    id: 'slipper',
    src: slipperImg,
    alt: 'Transparent faceted glass slipper with realistic reflections',
    label: 'Glass Slipper',
  },
  crown: {
    id: 'crown',
    src: crownImg,
    alt: 'Ornate Mughal-style gold crown inlaid with gemstones and pearls',
    label: 'Mughal Crown',
  },
  chandelier: {
    id: 'chandelier',
    src: chandelierImg,
    alt: 'Luxurious crystal chandelier with hanging cut-glass drops',
    label: 'Crystal Chandelier',
  },
};

export const CHAPTERS = [
  {
    id: 'day1',
    dayNum: 1,
    label: 'DAY 1',
    chapterLabel: 'CHAPTER 1',
    title: 'HOCUS POCUS',
    tagline: "WHERE THE RULES OF REALITY DON'T APPLY!",
    instruction: 'WIND THE REEL ↻ TO REVEAL THE FIRST CHAPTER',
    subInstruction: 'Keep rotating to power up the projector.',
    continueLabel: 'CONTINUE TO CHAPTER 2 →',
    nextChapterId: 'day2',
    clues: ['glasses', 'broom', 'anklet'],
    fire: {
      primary: '#2ee58a',
      secondary: '#ff7a1f',
      mid: '#0e9f5c',
      highlight: '#ffe47a',
      core: '#f2fff7',
      char: '#06130c',
      smoke: 'rgba(18, 28, 22, 0.42)',
    },
    projector: {
      accentHex: 0x35f094,
      accentCss: '#2ee58a',
      secondaryHex: 0xff8a2b,
      fillHex: 0xc2ffe0,
      smokeHex: 0x1b3025,
      coreCss: '#e8fff2',
      exposure: 1.24,
      beamBoost: 1.05,
    },
    poster: {
      bg: 'linear-gradient(180deg, #050f10 0%, #0a251d 36%, #0d3126 64%, #040b0a 100%)',
      accent: '#2ee58a',
      highlight: '#dbffec',
      warm: '#78ffd0',
    },
  },
  {
    id: 'day2',
    dayNum: 2,
    label: 'DAY 2',
    chapterLabel: 'CHAPTER 2',
    title: 'FOREVER HOUSEFULL HUNGAMA',
    tagline: 'NO LOGIC, JUST BOX OFFICE MAGIC.',
    instruction: 'WIND THE REEL ↻ TO REVEAL THE NEXT CHAPTER',
    subInstruction: 'Keep rotating to power up the projector.',
    continueLabel: 'CONTINUE TO CHAPTER 3 →',
    nextChapterId: 'day3',
    clues: ['train', 'bowler', 'heartshades'],
    fire: {
      primary: '#ff6a1a',
      secondary: '#ffcf54',
      mid: '#c42d08',
      highlight: '#ffe48a',
      core: '#fff5c8',
      char: '#1d0702',
      smoke: 'rgba(34, 18, 12, 0.42)',
    },
    projector: {
      accentHex: 0xff7b29,
      accentCss: '#ff6a1a',
      secondaryHex: 0xffcf54,
      fillHex: 0xffdfb8,
      smokeHex: 0x3b2116,
      coreCss: '#fff2b8',
      exposure: 1.32,
      beamBoost: 1.2,
    },
    poster: {
      bg: 'linear-gradient(180deg, #1b0504 0%, #5e170c 34%, #8f2d12 64%, #180403 100%)',
      accent: '#ff8a2b',
      highlight: '#ffe8a8',
      warm: '#ffb84d',
    },
  },
  {
    id: 'day3',
    dayNum: 3,
    label: 'DAY 3',
    chapterLabel: 'CHAPTER 3',
    title: 'THE ROYAL GUPSHAP',
    tagline: 'FROM ROYAL COURTS TO FASHION REPORTS!',
    instruction: 'WIND THE REEL ↻ TO REVEAL THE NEXT CHAPTER',
    subInstruction: 'Keep rotating to power up the projector.',
    continueLabel: null,
    nextChapterId: null,
    clues: ['slipper', 'crown', 'chandelier'],
    fire: {
      primary: '#f5c442',
      secondary: '#ffaa33',
      mid: '#b57b14',
      highlight: '#ffe9a0',
      core: '#fffbe0',
      char: '#1f1404',
      smoke: 'rgba(32, 24, 14, 0.4)',
    },
    projector: {
      accentHex: 0xffcf4f,
      accentCss: '#f5c442',
      secondaryHex: 0xffaa33,
      fillHex: 0xfff0c2,
      smokeHex: 0x382b15,
      coreCss: '#fff8d4',
      exposure: 1.3,
      beamBoost: 1.15,
    },
    poster: {
      bg: 'linear-gradient(180deg, #12060a 0%, #4d141c 35%, #163d34 68%, #0a0909 100%)',
      accent: '#f5c442',
      highlight: '#fff6d0',
      warm: '#2ca58d',
    },
  },
];

export const CHAPTER_IDS = CHAPTERS.map((c) => c.id);

export function getChapterById(id) {
  return CHAPTERS.find((c) => c.id === id) || CHAPTERS[0];
}

export function getChapterIndex(id) {
  const idx = CHAPTERS.findIndex((c) => c.id === id);
  return idx >= 0 ? idx : 0;
}

export function getNextLockedChapter(unlockedChapters = []) {
  const unlocked = new Set(Array.isArray(unlockedChapters) ? unlockedChapters : []);
  return CHAPTERS.find((c) => !unlocked.has(c.id)) || null;
}

// Required total physical rotation (radians) on the winding wheel to trigger breakdown & fire.
// ~3.5 full circular revolutions of deliberate winding!
export const REQUIRED_WIND_RADIANS = Math.PI * 2 * 3.4;

// Preload all 9 photorealistic clue/poster assets eagerly so reveals have zero flash.
export function preloadChapterAssets() {
  if (typeof window === 'undefined') return;
  Object.values(CLUE_CATALOG).forEach((clue) => {
    const img = new window.Image();
    img.src = clue.src;
  });
}
