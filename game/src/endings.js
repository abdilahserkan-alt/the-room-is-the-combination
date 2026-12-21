// Five ways the ninth hour can end. Two are escapes through the door (graded
// by how cleanly you solved it), one is the storm window, one is the secret
// the clockmaker hid under the floor, and one is the tide.
export const ENDINGS = {
  'clockmakers-heir': {
    title: 'THE CLOCKMAKER\'S HEIR',
    grade: 'S',
    text: 'No hints. No guessing. You counted the room, read its shadows, and '
      + 'claimed the ninth hour as your own. On the wet street, every clock in '
      + 'the city ticks once, in salute.',
  },
  apprentice: {
    title: 'THE APPRENTICE ESCAPES',
    grade: 'B',
    text: 'The chain falls and you are out into the storm-washed street, '
      + 'breathing hard. Behind you the great clock resumes — six, seven, '
      + 'eight — waiting for the next pair of hands.',
  },
  'storm-window': {
    title: 'THROUGH THE STORM',
    grade: 'C',
    text: 'Paint screams, the sash gives, and you pour yourself into the rain '
      + 'like something spilled. You are free, soaked, and you never did learn '
      + 'what the door wanted. The room keeps its combination.',
  },
  'ninth-hour': {
    title: 'YOU BECOME THE NINTH HOUR',
    grade: 'S+',
    text: 'The greased heart seats home. You wind the great clock backward — '
      + 'nine, eight, seven, six — and the tide outside forgets the street. '
      + 'In the painting, the woman lowers her watch and smiles. The room is '
      + 'yours now. So is the hour.',
  },
  'tenth-chime': {
    title: 'THE TENTH CHIME',
    grade: 'F',
    text: 'The tenth chime sounds like a bell under water. The floodgate '
      + 'opens, the street becomes the river, and the room keeps you the way '
      + 'it kept the clockmaker: stopped, at nine, forever.',
  },
};

export const ENDING_IDS = Object.keys(ENDINGS);

// Which door-escape the player earned: clean solving (no hints, rival kept
// under 25 minutes) makes an heir; anything else makes an apprentice.
export function doorEscapeEnding(state) {
  return state.hintsUsed === 0 && state.rivalMinutes < 25
    ? 'clockmakers-heir'
    : 'apprentice';
}

export function finalScore(state) {
  if (!state.ending) return 0;
  const base = {
    'clockmakers-heir': 1000, 'ninth-hour': 1200, apprentice: 700,
    'storm-window': 450, 'tenth-chime': 100,
  }[state.ending] ?? 0;
  const clueBonus = state.clues.length * 10;
  const rivalPenalty = state.rivalMinutes * 4;
  const hintPenalty = state.hintsUsed * 40;
  const wrongPenalty = state.wrongCodes * 25;
  return Math.max(0, base + clueBonus - rivalPenalty - hintPenalty - wrongPenalty);
}
