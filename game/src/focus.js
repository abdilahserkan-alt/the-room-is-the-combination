// Keyboard-only play: Tab cycles the room's hotspots, arrows walk the
// open menu, [ ] cycles inventory tools, and Enter acts wherever the
// focus sits. Mouse players never see any of this; keyboard players get
// the whole game, menus and combinations included.
import { HOTSPOTS } from './content-hotspots.js';
import { menuRowsFor } from './render-panels.js';
import { sounds } from './audio.js';

// The safe joins the cycle only once the painting is open; before that
// the painting speaks for it.
export function cycleHotspot(game, direction) {
  const ids = HOTSPOTS.map((h) => h.id)
    .filter((id) => id !== 'safe' || game.state.flags.paintingOpen);
  const current = ids.indexOf(game.ui.focusHotspot);
  const next = current < 0
    ? (direction > 0 ? 0 : ids.length - 1)
    : (current + direction + ids.length) % ids.length;
  game.ui.focusHotspot = ids[next];
  game.ui.focusMode = 'room';
  sounds.click();
}

export function cycleItem(game, direction) {
  if (game.state.items.length === 0) return;
  const n = game.state.items.length;
  game.ui.focusItem = ((game.ui.focusItem + direction) % n + n) % n;
  game.ui.focusMode = 'item';
  sounds.click();
}

export function moveMenuCursor(game, direction) {
  const rows = menuRowsFor(game.state, game.ui.menuHotspot);
  if (rows.length === 0) return;
  game.ui.menuCursor = ((game.ui.menuCursor + direction) % rows.length + rows.length) % rows.length;
  game.ui.focusMode = 'menu';
  sounds.click();
}

// Enter / Space, wherever the keyboard focus currently sits.
export function activateFocus(game) {
  const ui = game.ui;
  if (ui.panel === 'menu') {
    const rows = menuRowsFor(game.state, ui.menuHotspot);
    const row = rows[Math.min(ui.menuCursor, rows.length - 1)];
    if (row) game.dispatch(row.id);
    else game.dispatch('close-panel');
  } else if (!ui.panel && ui.focusHotspot
    && (ui.focusMode === 'room' || ui.focusMode === 'menu')) {
    game.openHotspot(ui.focusHotspot);
    ui.focusMode = 'menu';
  } else if (!ui.panel && ui.focusMode === 'item' && game.state.items[ui.focusItem]) {
    game.dispatch(`item:${game.state.items[ui.focusItem]}`);
  }
}
