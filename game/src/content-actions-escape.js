// Escape actions: the costly brute-force option, the storm-window exit, the
// secret clockwork ending, and simply walking out. The door ending is graded
// by how cleanly the room was solved; the window is always there for players
// who would rather be wet than clever.
export const ESCAPE_ACTIONS = [
  {
    id: 'force-chain', hotspot: 'door', step: true, label: 'Force the chain (+15 min, likely fails)',
    requires: { notFlags: ['doorOpen'] },
    repeatable: true,
    effects: {
      rival: 15,
      message: 'You heave. The chain holds like it was forged from the law itself. Minute hand +15 min. Brute force is the rival\'s favourite food.',
    },
  },
  {
    id: 'oil-window', hotspot: 'window', step: true, label: 'Oil the painted window seam',
    requires: { items: ['oil-can'], notFlags: ['windowOiled'] },
    effects: {
      flags: ['windowOiled'], progress: true,
      message: 'Clock oil creeps into the painted seam, softening decades in seconds.',
    },
  },
  {
    id: 'pry-window', hotspot: 'window', step: true, label: 'Pry the sash with the pry blade',
    requires: { flags: ['windowOiled', 'pryBlade'], notFlags: ['windowOpen'] },
    effects: {
      flags: ['windowOpen'], progress: true,
      message: 'Paint screams, the sash lurches up. Rain and river-smell pour in. Freedom, of a kind.',
    },
  },
  {
    id: 'climb-window', hotspot: 'window', step: true, label: 'Climb out into the storm',
    requires: { flags: ['windowOpen'] },
    effects: { ending: 'storm-window', progress: true, message: 'You pour yourself into the rain…' },
  },
  {
    id: 'open-clock-case', hotspot: 'clock', step: true, label: 'Unscrew the clock case',
    requires: { items: ['screwdriver'], flags: ['deedTaken'], notFlags: ['clockCaseOpen'] },
    effects: {
      flags: ['clockCaseOpen'], progress: true,
      message: 'The case opens on an empty heart-socket, polished by waiting.',
    },
  },
  {
    id: 'seat-heart-gear', hotspot: 'clock', step: true, label: 'Seat the greased heart gear',
    requires: { flags: ['clockCaseOpen', 'heartGearGreased'], items: ['heart-gear'], notFlags: ['heartSeated'] },
    effects: {
      flags: ['heartSeated'], progress: true,
      message: 'The heart gear seats home with a sound like a held breath let go.',
    },
  },
  {
    id: 'wind-backward', hotspot: 'clock', step: true, label: 'Wind the clock backward with the winding key',
    requires: { flags: ['heartSeated'], items: ['winding-key'] },
    effects: { ending: 'ninth-hour', progress: true, message: 'Nine… eight… seven… six. The tide forgets the street.' },
  },
  {
    id: 'leave-door', hotspot: 'door', step: true, label: 'Walk out into the ninth hour',
    requires: { flags: ['doorOpen'] },
    effects: { ending: 'door-escape', progress: true, message: 'The chain is off. You step into the storm-washed street.' },
  },
];
