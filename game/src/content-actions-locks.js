// Lock-chain actions: the three chained locks and everything they gate.
// Opening one re-locks another (painting latch, desk drawer), and each opened
// lock moves the hour hand, throwing the shadow onto the next clue.
export const LOCK_ACTIONS = [
  {
    id: 'open-painting', hotspot: 'painting', step: true, label: 'Swing the painting open',
    requires: { notFlags: ['paintingOpen', 'paintingRelocked'] },
    effects: {
      flags: ['paintingOpen'], progress: true,
      message: 'The painting swings on a hinge. Behind it: a dial safe, brass and patient.',
    },
  },
  {
    id: 'pry-painting-latch', hotspot: 'painting', step: true, label: 'Argue the latch open with the letter opener',
    requires: { flags: ['paintingRelocked'], items: ['letter-opener'] },
    effects: {
      flags: ['paintingOpen'], clearFlags: ['paintingRelocked'], clues: ['painting-latch'], progress: true,
      message: 'The opener slides in, the re-locked latch sighs, and the painting swings open again. The law has a price; you just paid it in cleverness.',
    },
  },
  {
    id: 'read-spines-shadow', hotspot: 'bookshelf', step: true, label: 'Read the spines the shadow lights',
    requires: { hourAtLeast: 7, notFlags: ['spinesRead'] },
    effects: {
      flags: ['spinesRead'], clues: ['shadow-on-books', 'safe-dial'], progress: true,
      message: 'The seven-o\'clock shadow lights three spines: volumes II, V, VIII. Two — five — eight.',
    },
  },
  {
    id: 'read-spines-candle', hotspot: 'bookshelf', step: true, label: 'Read the spines by candlelight',
    requires: { items: ['lit-candle'], notFlags: ['spinesRead'] },
    effects: {
      flags: ['spinesRead'], clues: ['spines-by-candle', 'safe-dial'], progress: true,
      message: 'Candlelight picks out three spines from the dark, gilt catching the flame: II, V, VIII. Two — five — eight. The candle still burns — keep it that way.',
    },
  },
  {
    // The costly shortcut, offered in plain sight: burn the only lit candle
    // behind the portrait and the numerals painted into its backdrop glow
    // through the canvas — the safe's stops, before the drawer even opens.
    // The price is real: no candle left for the spines or the deed's ink.
    id: 'backlight-portrait', hotspot: 'painting', step: true,
    label: 'Burn the lit candle behind the portrait (candle spent)',
    requires: { items: ['lit-candle'], notFlags: ['spinesRead', 'candleSpentOnPortrait'] },
    effects: {
      flags: ['spinesRead', 'candleSpentOnPortrait'], consumeItems: ['lit-candle'],
      clues: ['portrait-candle', 'safe-dial'], progress: true,
      message: 'You hold the flame behind the canvas until it dies. Through the paint, three numerals glow: II, V, VIII — the safe\'s stops, bought with your only light. The candle is spent; the dark keeps the rest.',
    },
  },
  {
    id: 'loot-drawer', hotspot: 'drawer', step: true, label: 'Empty the drawer',
    requires: { flags: ['drawerOpen'], notFlags: ['drawerEmptied'] },
    effects: {
      flags: ['drawerEmptied'], items: ['screwdriver', 'pocket-watch', 'ribbon'],
      clues: ['drawer-opened-seven'], progress: true,
      message: 'Inside: a screwdriver, a stopped pocket watch, a measuring ribbon. Tools, not treasure.',
    },
  },
  {
    id: 'loot-safe', hotspot: 'safe', step: true, label: 'Empty the safe',
    requires: { flags: ['safeOpen'], notFlags: ['safeEmptied'] },
    effects: {
      flags: ['safeEmptied', 'deedTaken'], items: ['winding-key', 'lens'],
      clues: ['safe-opened-eight', 'deed-letter'], progress: true,
      message: 'A winding key, a lens, and a deed: "I hid my heart under the floor the eight-o\'clock shadow finds…"',
    },
  },
  {
    id: 'unscrew-stove-grate', hotspot: 'stove', step: true, label: 'Unscrew the stove grate',
    requires: { items: ['screwdriver'], notFlags: ['grateOpen'] },
    effects: {
      flags: ['grateOpen'], items: ['oil-can'], progress: true,
      message: 'Four screws, one hiding place: a can of clock oil, thin as water.',
    },
  },
  {
    id: 'reach-brass-key', hotspot: 'radiator', step: true, label: 'Fish behind the radiator with the reach tool',
    requires: { flags: ['reachTool'], notItems: ['brass-key'] },
    effects: {
      items: ['brass-key'], progress: true,
      message: 'The tweezers close on something warm and small: a brass key, exactly toolbox-shaped.',
    },
  },
  {
    id: 'unlock-toolbox', hotspot: 'toolbox', step: true, label: 'Unlock the toolbox with the brass key',
    requires: { items: ['brass-key'], notFlags: ['toolboxOpen'] },
    effects: {
      flags: ['toolboxOpen'], items: ['iron-file'], progress: true,
      message: 'The toolbox opens on an iron file and the smell of old rain.',
    },
  },
  {
    id: 'force-toolbox', hotspot: 'toolbox', step: true, label: 'Force the toolbox latch (+6 min)',
    requires: { items: ['screwdriver'], notFlags: ['toolboxOpen'] },
    effects: {
      flags: ['toolboxOpen'], items: ['iron-file'], rival: 6, progress: true,
      message: 'The latch screams and gives. The noise costs you: minute hand +6 min. Inside: an iron file.',
    },
  },
  {
    id: 'find-floorboard-shadow', hotspot: 'floorboard', step: true, label: 'Follow the eight-o\'clock shadow',
    requires: { hourAtLeast: 8, notFlags: ['floorboardFound'] },
    effects: {
      flags: ['floorboardFound'], clues: ['shadow-on-floor'], progress: true,
      message: 'The shadow spears one floorboard by the rug: nails bright, edges loose. Something sleeps under it.',
    },
  },
  {
    id: 'measure-shadow-ribbon', hotspot: 'floorboard', step: true, label: 'Measure the shadow with the marked ribbon',
    requires: { flags: ['ribbonMarked', 'deedTaken'], notFlags: ['floorboardFound'] },
    effects: {
      flags: ['floorboardFound'], clues: ['shadow-on-floor'], progress: true,
      message: 'Knot by chalked knot, the ribbon walks the shadow to one loose floorboard. Found it.',
    },
  },
  {
    id: 'pry-floorboard', hotspot: 'floorboard', step: true, label: 'Pry the floorboard with the letter opener',
    requires: { flags: ['floorboardFound'], items: ['letter-opener'], notItems: ['heart-gear'] },
    effects: {
      items: ['heart-gear'], progress: true,
      message: 'Under the board, wrapped in oilcloth: the heart gear. The great clock\'s missing heart.',
    },
  },
  {
    // The three-nines payoff: a player who counted the witnesses can
    // foresee the door's whole combination after lock 1 — seven earned,
    // nine witnessed, so the safe must earn eight between them. The door
    // itself still refuses until eight is genuinely earned; understanding
    // arrives early, the hour does not. The ordinary deduce-final route
    // below needs no witnesses, so this layer can never soft-lock anyone.
    id: 'foresee-final', hotspot: 'door', step: true,
    label: 'Foresee: seven earned, nine witnessed — what between?',
    requires: { flags: ['drawerOpenedOnce', 'ninesCounted'], notFlags: ['finalKnown'] },
    effects: {
      flags: ['finalKnown'], clues: ['final-combination'], progress: true,
      message: 'Seven earned. Nine witnessed three times. The safe must earn eight between them: 7 — 8 — 9, foretold before the dial turns.',
    },
  },
  {
    id: 'deduce-final', hotspot: 'door', step: true, label: 'Think: what does the door remember?',
    // drawerOpenedOnce: the safe has re-locked the drawer by now, and
    // thinking must not require re-opening it first.
    requires: { flags: ['drawerOpenedOnce', 'safeOpen'], notFlags: ['finalKnown'] },
    effects: {
      flags: ['finalKnown'], clues: ['final-combination'], progress: true,
      message: 'Seven when the drawer opened. Eight when the safe opened. Nine is yours to claim. 7 — 8 — 9.',
    },
  },
];
