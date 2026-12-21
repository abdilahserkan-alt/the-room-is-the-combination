// Every tool the clockmaker left behind. Items are picked up from hotspots,
// combined in the inventory, and spent on the room. `glyph` is the two-letter
// stamp drawn on the inventory slot; `where` is where the room hides it.
export const ITEMS = {
  'letter-opener': {
    name: 'Letter Opener', glyph: 'LO', where: 'on the desk, beside the note',
    blurb: 'Thin, stiff, and sharp enough to argue with a latch.',
  },
  chalk: {
    name: 'Chalk Stick', glyph: 'CH', where: 'on the desk, by the ledger',
    blurb: 'For marking what the shadows show you, before they move.',
  },
  matches: {
    name: 'Matches', glyph: 'MA', where: 'in the coat pocket',
    blurb: 'Three dry matches. The room is damp; spend them well.',
  },
  candle: {
    name: 'Candle Stub', glyph: 'CA', where: 'on the fireplace mantel',
    blurb: 'One of nine stubs. This one still has a wick worth lighting.',
  },
  'lit-candle': {
    name: 'Lit Candle', glyph: 'LC', where: 'matches + candle stub',
    blurb: 'A small, brave light. Book spines and hidden ink fear it.',
  },
  tweezers: {
    name: 'Tweezers', glyph: 'TW', where: 'buried in the plant pot soil',
    blurb: 'For reaching where fingers should not go.',
  },
  mirror: {
    name: 'Hand Mirror', glyph: 'MI', where: 'on the washstand',
    blurb: 'Silvered glass. Steam and candlelight both write on it.',
  },
  screwdriver: {
    name: 'Screwdriver', glyph: 'SC', where: 'inside the desk drawer',
    blurb: 'Flat-headed, worn smooth by forty years of clock cases.',
  },
  'pocket-watch': {
    name: 'Pocket Watch', glyph: 'PW', where: 'inside the desk drawer',
    blurb: 'Stopped at six, like everything else here. It wants winding.',
  },
  ribbon: {
    name: 'Measuring Ribbon', glyph: 'RI', where: 'inside the desk drawer',
    blurb: 'Knotted every hand-span. The clockmaker measured shadows with it.',
  },
  'oil-can': {
    name: 'Oil Can', glyph: 'OI', where: 'behind the stove grate',
    blurb: 'Clock oil, thin as water. Rust and dry gears both surrender to it.',
  },
  'iron-file': {
    name: 'Iron File', glyph: 'IF', where: 'inside the toolbox',
    blurb: 'Coarse teeth. It can teach a letter opener to pry.',
  },
  'brass-key': {
    name: 'Brass Key', glyph: 'BK', where: 'behind the radiator, out of finger reach',
    blurb: 'Small, warm, and exactly toolbox-shaped.',
  },
  'winding-key': {
    name: 'Winding Key', glyph: 'WK', where: 'inside the dial safe',
    blurb: 'The clockmaker\'s own key. It fits the great clock — and the watch.',
  },
  lens: {
    name: 'Magnifying Lens', glyph: 'LE', where: 'inside the dial safe',
    blurb: 'Brass-rimmed. Small writing and faint ink cannot hide from it.',
  },
  'heart-gear': {
    name: 'Heart Gear', glyph: 'HG', where: 'under the floorboard the eight-o\'clock shadow finds',
    blurb: 'The great clock\'s missing heart. Dry, dusty, and waiting.',
  },
};

export const ITEM_IDS = Object.keys(ITEMS);
