// Mouse and keyboard. Clicks hit-test the renderers' button registry first,
// then room hotspots. Keys: digits for the keypad, H hint, I journal,
// Esc close, Enter confirm, P pause, M mute, R restart.
import { buttonRegistry } from './draw-helpers.js';
import { hotspotAt } from './content-hotspots.js';

export function attachInput(canvas, game) {
  function toLogical(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * 1280,
      y: ((event.clientY - bounds.top) / bounds.height) * 800,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toLogical(event);
    game.ui.mouseX = x;
    game.ui.mouseY = y;
    const hotspot = y > 88 && y < 688 ? hotspotAt(x, y) : null;
    game.ui.hoverLabel = hotspot && !game.ui.panel ? hotspot.label : null;
    canvas.style.cursor = hotspot || buttonAt(x, y) ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toLogical(event);
    const button = buttonAt(x, y);
    if (button) {
      game.dispatch(button.action);
      return;
    }
    if (game.ui.panel || game.ui.paused || game.state.ending) return;
    if (y <= 88 || y >= 688) return;
    const hotspot = hotspotAt(x, y);
    if (hotspot) game.openHotspot(hotspot.id);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'Escape') { game.dispatch('close-panel'); return; }
    if (key === 'p' || key === 'P') { game.togglePause(); return; }
    if (key === 'm' || key === 'M') { game.dispatch('mute'); return; }
    if (key === 'r' || key === 'R') { game.dispatch('restart'); return; }
    if (game.ui.paused) return;
    if (key === 'h' || key === 'H') { game.dispatch('hint'); return; }
    if (key === 'i' || key === 'I') { game.dispatch('journal'); return; }
    if (key === '?') { game.dispatch('help'); return; }
    if (game.ui.panel === 'keypad') {
      if (/^[0-9]$/.test(key)) game.dispatch(`keypad:${key}`);
      else if (key === 'Backspace') game.dispatch('keypad:⌫');
      else if (key === 'Enter') game.dispatch('keypad-enter');
    } else if (game.ui.panel === 'safe-dial') {
      if (key === 'ArrowLeft') game.dispatch('dial:-1');
      else if (key === 'ArrowRight') game.dispatch('dial:1');
      else if (key === 'Enter') game.dispatch('dial-set');
      else if (/^[0-9]$/.test(key)) game.setDialValue(Number(key));
    } else if (game.ui.panel === 'final-dial') {
      if (key === 'Enter') game.dispatch('final-enter');
      else if (/^[0-9]$/.test(key)) game.cycleFinalStop(Number(key));
    }
  });
}

function buttonAt(x, y) {
  const buttons = buttonRegistry.buttons;
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}
