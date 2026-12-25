export const ITEM_ORDER = [
  "shades",
  "jhumkas",
  "bouffant",
  "dupatta",
  "gown",
  "tiara",
  "mic",
  "sneakers",
  "samosa",
  "headset",
  "starclip",
  "popcorn",
];

// Metadata + thumbnail viewBox for all 12 items (9 original + 3 new)
export const ITEMS = {
  shades: { key: "shades", label: "Heart shades", viewBox: "105 172 190 88", zone: "eyes" },
  jhumkas: { key: "jhumkas", label: "Jhumkas", viewBox: "56 232 288 104", zone: "ears" },
  bouffant: { key: "bouffant", label: "Retro hair", viewBox: "50 56 300 184", zone: "head" },
  dupatta: { key: "dupatta", label: "Dupatta", viewBox: "10 258 380 182", zone: "body" },
  gown: { key: "gown", label: "Red gown", viewBox: "50 290 300 144", zone: "body" },
  tiara: { key: "tiara", label: "Tiara", viewBox: "130 50 140 85", zone: "head" },
  mic: { key: "mic", label: "Gold mic", viewBox: "294 236 92 154", zone: "hand" },
  sneakers: { key: "sneakers", label: "Sneakers", viewBox: "96 388 208 62", zone: "feet" },
  samosa: { key: "samosa", label: "Samosa bag", viewBox: "8 256 124 134", zone: "hand" },
  headset: { key: "headset", label: "Dir. headset", viewBox: "76 92 250 188", zone: "head" },
  starclip: { key: "starclip", label: "Star clip", viewBox: "222 104 92 84", zone: "head" },
  popcorn: { key: "popcorn", label: "Popcorn crown", viewBox: "120 40 160 98", zone: "head" },
};

// 4 rounds with neutral clues (fits any gender, solo artist, duo, or group!)
export const ROUNDS = [
  {
    id: 1,
    badge: "ROUND 1 • DRAMA EYES",
    want: ["shades"],
    say: "Round 1: My eyes need DRAMA, darling!",
    clue: "Clue 1: made a whole crowd scream.",
    coachTip: "Tap OR drag the right item onto Bubbly!",
    mood: "excited",
    surpriseAfter: "mouse",
  },
  {
    id: 2,
    badge: "ROUND 2 • CHHAN-CHHAN",
    want: ["jhumkas"],
    say: "Round 2: Make me go chhan-chhan when I shake my head!",
    clue: "Clue 2: known for owning a whole stage.",
    coachTip: "Pick the sparkling accessory for Bubbly's ears!",
    mood: "twirl",
    surpriseAfter: "cat",
  },
  {
    id: 3,
    badge: "ROUND 3 • OLD HEROINE",
    want: ["bouffant", "dupatta"],
    say: "Round 3: Old cinema vibes! Big hair, and something flying in the wind!",
    clue: "Clue 3: you might be humming their song already.",
    coachTip: "Find BOTH items for this look!",
    mood: "smug",
    surpriseAfter: "sneeze",
  },
  {
    id: 4,
    badge: "FINAL • RED CARPET",
    want: ["gown", "tiara", "mic"],
    say: "FINAL: RED CARPET! A dress, a crown, and something for my speech. NOW!",
    clue: "",
    coachTip: "All 3 red-carpet pieces to unlock the reveal!",
    mood: "hook",
    surpriseAfter: null,
  },
];

export const TOTAL_REQUIRED = ROUNDS.reduce((sum, r) => sum + r.want.length, 0);

// Draw layer order on Bubbly so accessories sit naturally (back -> front)
export const WORN_LAYER_ORDER = [
  "dupatta",
  "gown",
  "sneakers",
  "bouffant",
  "headset",
  "starclip",
  "popcorn",
  "tiara",
  "shades",
  "jhumkas",
  "mic",
  "samosa",
];
