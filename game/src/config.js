// Twin Market Morning — level data.
// Each level is one hand-drawn scene shown twice. The right panel carries
// seven small changes; `diffs` says where each change lives (design units
// inside a 584x492 panel), how generous its click radius is, and what it is,
// so a found marker can name the difference it caught.

export const PANEL = { w: 584, h: 492, y: 104, leftX: 40, rightX: 656 };
export const VIEW = { w: 1280, h: 720 };

export const LEVELS = [
  {
    id: 'market',
    name: 'Twin Market Morning',
    place: 'Pasar Pagi · dawn',
    par: 110,
    diffs: [
      { id: 'awning', x: 148, y: 182, r: 52, label: 'The left awning changed colour' },
      { id: 'lantern', x: 292, y: 82, r: 34, label: 'A paper lantern is missing' },
      { id: 'badge', x: 456, y: 126, r: 32, label: 'The stall number changed' },
      { id: 'apples', x: 104, y: 368, r: 46, label: 'The apples turned green' },
      { id: 'cat', x: 66, y: 446, r: 42, label: 'The market cat wandered off' },
      { id: 'bananas', x: 472, y: 262, r: 42, label: 'A bunch of bananas vanished' },
      { id: 'jar', x: 232, y: 318, r: 36, label: 'The middle jar changed colour' },
    ],
  },
  {
    id: 'harbour',
    name: 'Harbour at Dusk',
    place: 'Pelabuhan Senja · dusk',
    par: 120,
    diffs: [
      { id: 'lighthouse', x: 494, y: 232, r: 56, label: 'The lighthouse stripes changed' },
      { id: 'patch', x: 231, y: 231, r: 42, label: 'The sail lost its patch' },
      { id: 'flag', x: 224, y: 137, r: 42, label: 'The pennant changed colour' },
      { id: 'moon', x: 88, y: 72, r: 38, label: 'The moon filled in' },
      { id: 'gull', x: 352, y: 92, r: 36, label: 'One gull flew away' },
      { id: 'barrel', x: 92, y: 438, r: 42, label: 'The front barrel changed colour' },
      { id: 'lamp', x: 404, y: 382, r: 38, label: 'The dock lamp went out' },
    ],
  },
  {
    id: 'terraces',
    name: 'Rice Terraces at Noon',
    place: 'Sawah Bertingkat · noon',
    par: 125,
    diffs: [
      { id: 'roof', x: 122, y: 214, r: 50, label: 'The hut roof changed colour' },
      { id: 'scarecrow', x: 298, y: 278, r: 42, label: 'The scarecrow lost its hat' },
      { id: 'coconuts', x: 486, y: 152, r: 40, label: 'A coconut dropped' },
      { id: 'duck', x: 176, y: 440, r: 42, label: 'One duck is missing' },
      { id: 'flowers', x: 428, y: 404, r: 44, label: 'The flower patch changed colour' },
      { id: 'farmer', x: 384, y: 306, r: 42, label: "The farmer's hat changed colour" },
      { id: 'kite', x: 420, y: 84, r: 38, label: 'The kite changed shape' },
    ],
  },
  {
    id: 'station',
    name: 'The Little Station',
    place: 'Stasiun Kecil · afternoon',
    par: 125,
    diffs: [
      { id: 'clock', x: 298, y: 128, r: 40, label: 'The station clock tells another time' },
      { id: 'passenger', x: 438, y: 330, r: 42, label: 'A passenger left the window' },
      { id: 'platform', x: 229, y: 183, r: 34, label: 'The platform number changed' },
      { id: 'suitcase', x: 112, y: 440, r: 44, label: 'The suitcase changed colour' },
      { id: 'lamp', x: 538, y: 262, r: 38, label: 'The platform lamp went out' },
      { id: 'fruit', x: 66, y: 302, r: 44, label: 'The tree fruit changed colour' },
      { id: 'stripe', x: 348, y: 388, r: 46, label: 'The carriage stripe changed colour' },
    ],
  },
  {
    id: 'festival',
    name: 'Night Festival',
    place: 'Pasar Malam · night',
    par: 135,
    diffs: [
      { id: 'cabin', x: 541, y: 128, r: 44, label: 'A ferris cabin changed colour' },
      { id: 'lantern', x: 198, y: 96, r: 36, label: 'One lantern changed colour' },
      { id: 'drum', x: 148, y: 386, r: 46, label: 'The big drum changed colour' },
      { id: 'banner', x: 302, y: 152, r: 44, label: 'The banner star became a moon' },
      { id: 'moon', x: 84, y: 70, r: 38, label: 'The moon turned full' },
      { id: 'firework', x: 116, y: 150, r: 44, label: 'The firework changed colour' },
      { id: 'sign', x: 438, y: 426, r: 42, label: 'The food-stall sign changed' },
    ],
  },
];

export const HINTS_PER_LEVEL = 3;
export const SCORE = { find: 100, combo: 40, wrong: -25, hint: -50, timeBonusPerSecond: 2 };
