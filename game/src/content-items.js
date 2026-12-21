// Every tool the clockmaker left behind. Items are picked up from hotspots,
// combined in the inventory, and spent on the room. `blurb` is what the
// message line says when the player selects the tool — every field here
// is read by the game; there is no decorative data.
export const ITEMS = {
  'letter-opener': {
    name: 'Letter Opener',
    blurb: 'Thin, stiff, and sharp enough to argue with a latch.',
  },
  chalk: {
    name: 'Chalk Stick',
    blurb: 'For marking what the shadows show you, before they move.',
  },
  matches: {
    name: 'Matches',
    blurb: 'Three dry matches. The room is damp; spend them well.',
  },
  candle: {
    name: 'Candle Stub',
    blurb: 'One of nine stubs. This one still has a wick worth lighting.',
  },
  'lit-candle': {
    name: 'Lit Candle',
    blurb: 'A small, brave light. Book spines and hidden ink fear it.',
  },
  tweezers: {
    name: 'Tweezers',
    blurb: 'For reaching where fingers should not go.',
  },
  mirror: {
    name: 'Hand Mirror',
    blurb: 'Silvered glass. Steam and candlelight both write on it.',
  },
  screwdriver: {
    name: 'Screwdriver',
    blurb: 'Flat-headed, worn smooth by forty years of clock cases.',
  },
  'pocket-watch': {
    name: 'Pocket Watch',
    blurb: 'Stopped at six, like everything else here. It wants winding.',
  },
  ribbon: {
    name: 'Measuring Ribbon',
    blurb: 'Knotted every hand-span. The clockmaker measured shadows with it.',
  },
  'oil-can': {
    name: 'Oil Can',
    blurb: 'Clock oil, thin as water. Rust and dry gears both surrender to it.',
  },
  'iron-file': {
    name: 'Iron File',
    blurb: 'Coarse teeth. It can teach a letter opener to pry.',
  },
  'brass-key': {
    name: 'Brass Key',
    blurb: 'Small, warm, and exactly toolbox-shaped.',
  },
  'winding-key': {
    name: 'Winding Key',
    blurb: 'The clockmaker\'s own key. It fits the great clock — and the watch.',
  },
  lens: {
    name: 'Magnifying Lens',
    blurb: 'Brass-rimmed. Small writing and faint ink cannot hide from it.',
  },
  'heart-gear': {
    name: 'Heart Gear',
    blurb: 'The great clock\'s missing heart. Dry, dusty, and waiting.',
  },
};

export const ITEM_IDS = Object.keys(ITEMS);
