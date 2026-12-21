// The room, one frame, twenty-two places worth touching. Rectangles are in
// the 1280x800 logical canvas (header 0-88, room 88-688, inventory 688-800).
// The renderer draws the furniture to match these boxes and the input layer
// hit-tests clicks against them; small hotspots nested inside big ones
// (drawer in desk, safe behind painting) are listed after their parents so
// they win the click.
export const HOTSPOTS = [
  { id: 'window', label: 'Storm Window', rect: [48, 108, 180, 240] },
  { id: 'fireplace', label: 'Fireplace & Mantel', rect: [48, 380, 180, 180] },
  { id: 'radiator', label: 'Radiator', rect: [48, 584, 180, 84] },
  { id: 'calendar', label: 'Wall Calendar', rect: [252, 112, 100, 132] },
  { id: 'keyhooks', label: 'Hanging Keys', rect: [366, 112, 92, 124] },
  { id: 'bookshelf', label: 'Bookshelf', rect: [252, 264, 156, 220] },
  { id: 'workbench', label: 'Workbench Gears', rect: [252, 500, 156, 120] },
  { id: 'clock', label: 'The Great Clock', rect: [500, 96, 260, 320] },
  { id: 'desk', label: 'The Desk', rect: [420, 452, 420, 148] },
  { id: 'painting', label: 'The Painting', rect: [792, 112, 196, 208] },
  { id: 'coat', label: 'Coat Stand', rect: [1002, 140, 42, 300] },
  { id: 'door', label: 'Chained Door', rect: [1052, 108, 196, 336] },
  { id: 'stove', label: 'Stove & Teapot', rect: [792, 440, 140, 156] },
  { id: 'washstand', label: 'Washstand', rect: [948, 446, 104, 130] },
  { id: 'plant', label: 'Plant Pot', rect: [1064, 456, 72, 120] },
  { id: 'toolbox', label: 'Toolbox', rect: [1148, 492, 96, 84] },
  { id: 'rug', label: 'The Rug', rect: [440, 612, 400, 64] },
  { id: 'floorboard', label: 'Floorboard', rect: [856, 618, 140, 54] },
  { id: 'cat', label: 'The Cat', rect: [1010, 624, 100, 48] },
  { id: 'globe', label: 'Globe', rect: [1124, 592, 88, 84] },
  { id: 'drawer', label: 'Desk Drawer — Keypad', rect: [560, 480, 170, 62] },
  { id: 'safe', label: 'Dial Safe', rect: [824, 140, 132, 132] },
];

export const HOTSPOT_BY_ID = Object.fromEntries(HOTSPOTS.map((h) => [h.id, h]));

export function hotspotAt(x, y) {
  let found = null;
  for (const hotspot of HOTSPOTS) {
    const [rx, ry, rw, rh] = hotspot.rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) found = hotspot;
  }
  return found;
}
