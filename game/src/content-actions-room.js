// Room actions: examining, counting, and picking up. Every `step: true`
// action is one counted link in the puzzle chain; examines that teach a clue
// are steps too, because in this room looking IS solving — the codes are
// hidden in plain sight, and counting is the first lock's key.
export const ROOM_ACTIONS = [
  {
    id: 'read-desk-note', hotspot: 'desk', step: true, label: 'Read the desk note',
    requires: { notFlags: ['noteRead'] },
    effects: {
      flags: ['noteRead'], clues: ['law-of-locks', 'count-the-room'], progress: true,
      message: 'The note reads: "Every lock you open re-locks another… The drawer counts what the room keeps — gears, then keys, then candles."',
    },
  },
  {
    id: 'take-letter-opener', hotspot: 'desk', step: true, label: 'Take the letter opener',
    requires: { notItems: ['letter-opener'] },
    effects: { items: ['letter-opener'], progress: true, message: 'Taken: Letter Opener. Thin, stiff, argumentative.' },
  },
  {
    id: 'take-chalk', hotspot: 'desk', step: true, label: 'Take the chalk',
    requires: { notItems: ['chalk'] },
    effects: { items: ['chalk'], progress: true, message: 'Taken: Chalk Stick. For marking what shadows show you.' },
  },
  {
    id: 'examine-clock', hotspot: 'clock', step: true, label: 'Examine the great clock',
    requires: { notFlags: ['clockExamined'] },
    effects: {
      flags: ['clockExamined'], clues: ['clock-stopped-six', 'ninth-hour-deadline'], progress: true,
      message: 'Stopped at six, heart gear missing. Carved below: "Escape in the ninth hour, or not at all."',
    },
  },
  {
    id: 'examine-calendar', hotspot: 'calendar', step: true, label: 'Read the calendar',
    requires: { notFlags: ['calendarRead'] },
    effects: {
      flags: ['calendarRead'], clues: ['calendar-circle'], progress: true,
      message: 'Today is circled in red: "she comes back at nine. Be gone, or be hers." The six-o\'clock shadow points here. Nine, witnessed.',
    },
  },
  {
    id: 'count-gears', hotspot: 'workbench', step: true, label: 'Count the workbench gears',
    requires: { notFlags: ['gearsCounted'] },
    effects: {
      flags: ['gearsCounted'], clues: ['gears-counted'], progress: true,
      message: 'Seven gears hang over the workbench, polished and numbered by size. Seven.',
    },
  },
  {
    id: 'count-keys', hotspot: 'keyhooks', step: true, label: 'Count the hanging keys',
    requires: { notFlags: ['keysCounted'] },
    effects: {
      flags: ['keysCounted'], clues: ['keys-counted'], progress: true,
      message: 'Four keys: front, back, cellar, and one with no label. Four.',
    },
  },
  {
    id: 'count-candles', hotspot: 'fireplace', step: true, label: 'Count the mantel candles',
    requires: { notFlags: ['candlesCounted'] },
    effects: {
      flags: ['candlesCounted'], clues: ['candles-counted'], progress: true,
      message: 'Nine candle stubs in a careful row, tallest to shortest. Nine.',
    },
  },
  {
    id: 'deduce-drawer-code', hotspot: 'drawer', step: true, label: 'Put the counts in order',
    requires: { flags: ['noteRead', 'gearsCounted', 'keysCounted', 'candlesCounted'], notFlags: ['drawerCodeKnown'] },
    effects: {
      flags: ['drawerCodeKnown'], clues: ['drawer-code'], progress: true,
      message: 'Gears, keys, candles: 7 — 4 — 9. The drawer wants the room itself, counted.',
    },
  },
  {
    id: 'take-candle', hotspot: 'fireplace', step: true, label: 'Take a candle stub',
    requires: { notItems: ['candle', 'lit-candle'] },
    effects: { items: ['candle'], progress: true, message: 'Taken: Candle Stub — the one with a wick worth lighting. Eight remain in the row.' },
  },
  {
    id: 'search-coat', hotspot: 'coat', step: true, label: 'Search the coat pockets',
    requires: { notFlags: ['coatSearched'] },
    effects: {
      flags: ['coatSearched'], items: ['matches'], clues: ['coat-letter'], progress: true,
      message: 'Matches — and a letter: "when the hand reaches nine I will come through the door you chained."',
    },
  },
  {
    id: 'dig-plant', hotspot: 'plant', step: true, label: 'Dig in the plant soil',
    requires: { notItems: ['tweezers'] },
    effects: { items: ['tweezers'], progress: true, message: 'Buried in the soil: Tweezers. The clockmaker hid tools like seeds.' },
  },
  {
    id: 'take-mirror', hotspot: 'washstand', step: true, label: 'Take the hand mirror',
    requires: { notItems: ['mirror'] },
    effects: { items: ['mirror'], progress: true, message: 'Taken: Hand Mirror. Your reflection looks like it knows something.' },
  },
  {
    id: 'steam-mirror', hotspot: 'stove', step: true, label: 'Hold the mirror in the teapot steam',
    requires: { items: ['mirror'], notFlags: ['steamSeen'] },
    effects: {
      flags: ['steamSeen'], clues: ['steam-mirror'], progress: true,
      message: 'Steam fogs the glass and a finger-written word appears: "COUNT."',
    },
  },
  {
    id: 'examine-window', hotspot: 'window', step: true, label: 'Look out at the storm',
    requires: { notFlags: ['windowSeen'] },
    effects: {
      flags: ['windowSeen'], clues: ['tide-window'], progress: true,
      message: 'Storm water is over the street stones. The sash is painted shut — decades of paint, one thin seam.',
    },
  },
  {
    id: 'examine-rug', hotspot: 'rug', step: true, label: 'Study the rug pattern',
    requires: { notFlags: ['rugSeen'] },
    effects: {
      flags: ['rugSeen'], clues: ['rug-pattern'], progress: true,
      message: 'Woven into the rug: a clock with hands at seven, eight, nine — and an open door.',
    },
  },
  {
    id: 'examine-cat', hotspot: 'cat', step: true, label: 'Read the cat\'s collar',
    requires: { notFlags: ['catSeen'] },
    effects: {
      flags: ['catSeen'], clues: ['cat-collar'], progress: true,
      message: 'The tag reads: "NINE. Feed me at the chime." The cat sleeps on, unbothered. Nine, witnessed.',
    },
  },
  {
    id: 'examine-globe', hotspot: 'globe', label: 'Spin the globe',
    requires: { notFlags: ['globeSeen'] },
    effects: {
      flags: ['globeSeen'],
      message: 'The globe spins and stops with this street facing you. A red pin. Of course.',
    },
  },
  {
    id: 'examine-painting', hotspot: 'painting', step: true, label: 'Study the painting',
    requires: { notFlags: ['paintingSeen'] },
    effects: {
      flags: ['paintingSeen'], clues: ['portrait-woman'], progress: true,
      message: 'A woman in teal, holding a watch stopped at nine. The frame is hinged — and latched. Nine, witnessed.',
    },
  },
  {
    // Cross-reference, clue-gated: three separate objects each witness the
    // hour nine (calendar, painting, cat). Only a player who earned all
    // three journal clues can count them at the clock — and counting them
    // changes how the chained door reads (see foresee-final).
    id: 'count-three-nines', hotspot: 'clock', step: true,
    label: 'Count the nines the room keeps',
    requires: {
      clues: ['calendar-circle', 'portrait-woman', 'cat-collar'],
      notFlags: ['ninesCounted'],
    },
    effects: {
      flags: ['ninesCounted'], clues: ['three-nines'], progress: true,
      message: 'Calendar: she comes at nine. Painting: a watch stopped at nine. Cat: NINE. The room has told you its last hour three times.',
    },
  },
  {
    id: 'examine-door', hotspot: 'door', step: true, label: 'Examine the chained door',
    requires: { notFlags: ['doorSeen'] },
    effects: {
      flags: ['doorSeen'], clues: ['door-remembers'], progress: true,
      message: 'Chain, bolt, and three brass dials. No keyhole. The door remembers hours, not numbers.',
    },
  },
];
