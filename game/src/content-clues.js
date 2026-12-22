// The journal: every clue the player earns, in the clockmaker's own words
// where possible. A clue is only learnable before the lock it feeds — the
// solver test proves that ordering, so no code is ever a guess.
export const CLUES = {
  'law-of-locks': {
    title: 'The Law of Locks',
    text: 'Desk note, underlined twice: "Every lock you open re-locks another. '
      + 'That is not cruelty. That is the combination, keeping itself honest."',
  },
  'count-the-room': {
    title: 'Count What the Room Keeps',
    text: 'Under the law, smaller: "The drawer counts what the room keeps — '
      + 'gears, then keys, then candles. In that order. Do not guess; count."',
  },
  'ninth-hour-deadline': {
    title: 'The Ninth Hour',
    text: 'Carved under the clock face: "Escape in the ninth hour, or not at all. '
      + 'When the tenth chime sounds, the tide takes the street — and this room."',
  },
  'clock-stopped-six': {
    title: 'Stopped at Six',
    text: 'The great clock stopped at six, pendulum still, heart gear missing. '
      + 'Its hour hand is heavy: only an opened lock can move it.',
  },
  'calendar-circle': {
    title: 'The Circled Day',
    text: 'Calendar: today circled in red, annotated "she comes back at nine. '
      + 'Be gone, or be hers." The six-o\'clock shadow points straight at it. '
      + 'Nine, witnessed.',
  },
  'gears-counted': {
    title: 'Gears on the Workbench',
    text: 'Seven gears hang over the workbench, each polished, each numbered '
      + 'by size. Seven. The room keeps seven gears.',
  },
  'keys-counted': {
    title: 'Keys on Their Hooks',
    text: 'Four keys hang by the calendar — front, back, cellar, and one with '
      + 'no label at all. Four. The room keeps four keys.',
  },
  'candles-counted': {
    title: 'Candle Stubs on the Mantel',
    text: 'Nine candle stubs stand on the mantel in a careful row, tallest to '
      + 'shortest. Nine. The room keeps nine candles.',
  },
  'drawer-code': {
    title: 'The Drawer\'s Number',
    text: 'Gears, keys, candles: 7 — 4 — 9. The keypad wants the room itself, '
      + 'counted in order.',
  },
  'drawer-opened-seven': {
    title: 'The Hand Struck Seven',
    text: 'The drawer opened and somewhere inside the walls, a chain pulled: '
      + 'the great clock\'s hand jumped to seven. The painting latch clicked shut.',
  },
  'painting-latch': {
    title: 'The Painting Re-Locked',
    text: 'Opening the drawer re-locked the painting\'s latch — the law, kept. '
      + 'A thin blade could argue it open again.',
  },
  'portrait-woman': {
    title: 'The Woman in the Painting',
    text: 'A woman in a teal dress, holding a pocket watch stopped at nine. '
      + 'Her eyes follow the clock, not you. Nine, witnessed.',
  },
  'shadow-on-books': {
    title: 'Seven O\'Clock Shadow',
    text: 'At seven, the clock hand\'s shadow falls across the bookshelf and '
      + 'lights three spines: volumes II, V, and VIII. Two — five — eight.',
  },
  'spines-by-candle': {
    title: 'Spines by Candlelight',
    text: 'By candle and lens, three spines stand out from the shelf\'s dark: '
      + 'volumes II, V, and VIII. Two — five — eight.',
  },
  'portrait-candle': {
    title: 'Numerals Through Canvas',
    text: 'Burned behind the portrait, the candle lit what the painter hid in '
      + 'the backdrop: II, V, VIII glowing through canvas — and then the '
      + 'flame died, and the room kept its other secrets in the dark.',
  },
  'safe-dial': {
    title: 'The Safe\'s Three Stops',
    text: 'The dial safe wants three stops, left, right, left: 2 — 5 — 8, '
      + 'the volumes the shadow chose.',
  },
  'safe-opened-eight': {
    title: 'The Hand Struck Eight',
    text: 'The safe opened and the chain pulled again: the hand jumped to eight. '
      + 'Behind you, the desk drawer clicked itself locked.',
  },
  'deed-letter': {
    title: 'The Clockmaker\'s Deed',
    text: '"I hid my heart under the floor the eight-o\'clock shadow finds. '
      + 'Grease it, seat it, wind me backward — and the ninth hour is yours."',
  },
  'hidden-ink': {
    title: 'Ink Under Ink',
    text: 'Candle-heat blooms a second line on the deed: "The door remembers '
      + 'the hours you earned. It will not accept hours you merely found."',
  },
  'shadow-on-floor': {
    title: 'Eight O\'Clock Shadow',
    text: 'At eight, the hand\'s shadow spears one floorboard by the rug, '
      + 'nails bright, edges loose. Something sleeps under it.',
  },
  'rug-pattern': {
    title: 'The Rug\'s Pattern',
    text: 'Woven into the rug: a clock face with hands at seven, eight, nine — '
      + 'and a door standing open. Someone wove the way out under your feet.',
  },
  'steam-mirror': {
    title: 'Writing in Steam',
    text: 'Teapot steam fogs the mirror and a finger-written word appears: '
      + '"COUNT." Even the steam here gives instructions.',
  },
  'cat-collar': {
    title: 'The Cat\'s Collar',
    text: 'The cat\'s tag reads: "NINE. Feed me at the chime." The cat is '
      + 'asleep and entirely unbothered by your deadline. Nine, witnessed.',
  },
  'tide-window': {
    title: 'The Tide at the Window',
    text: 'Storm water is already over the street stones. At the tenth chime '
      + 'the floodgate opens and this room becomes the river\'s.',
  },
  'coat-letter': {
    title: 'Letter in the Coat',
    text: '"My love, when the hand reaches nine I will come through the door '
      + 'you chained. Leave the heart where I hid it." — unsigned.',
  },
  'watch-wound': {
    title: 'The Watch, Wound',
    text: 'Wound at last, the pocket watch ticks true: it counts the minute '
      + 'hand\'s creep exactly, so you will always know the rival\'s distance.',
  },
  'door-remembers': {
    title: 'The Door Remembers',
    text: 'The chained door has three dials and no keyhole. It does not want a '
      + 'number you found. It wants the hours you earned, in the order you earned them.',
  },
  'three-nines': {
    title: 'Three Witnesses to Nine',
    text: 'She comes back at nine (calendar). Her watch stopped at nine '
      + '(painting). "NINE. Feed me at the chime" (cat). Three witnesses, '
      + 'one hour: the door\'s last dial is nine, told three times.',
  },
  'final-combination': {
    title: 'The Room Is the Combination',
    text: 'Seven, when the drawer opened. Eight, when the safe opened. Nine, '
      + 'the hour you must claim yourself. 7 — 8 — 9. The room was the combination all along.',
  },
};

export const CLUE_IDS = Object.keys(CLUES);
