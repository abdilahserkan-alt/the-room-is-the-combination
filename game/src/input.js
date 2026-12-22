// Mouse and keyboard, either one sufficient on its own. Clicks hit-test
// the renderers' button registry first (hit-boxes ride the panel slide),
// then room hotspots. Keyboard-only: Tab cycles hotspots, Enter opens,
// arrows walk menus and journal pages, [ ] cycles tools, digits work the
// locks, H hint, I journal, Esc close, P pause, M mute, R restart.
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
    const button = buttonAt(x, y);
    buttonRegistry.hoverAction = button && button.action !== 'panel-body' ? button.action : null;
    canvas.style.cursor = hotspot || button ? 'pointer' : 'default';
  });

  // Press feedback: the button sinks under the finger and rises on
  // release, which is when the click (and the action) actually fires.
  canvas.addEventListener('mousedown', (event) => {
    const { x, y } = toLogical(event);
    buttonRegistry.pressedAction = buttonAt(x, y)?.action ?? null;
  });
  canvas.addEventListener('mouseup', () => { buttonRegistry.pressedAction = null; });
  canvas.addEventListener('mouseleave', () => {
    buttonRegistry.pressedAction = null;
    buttonRegistry.hoverAction = null;
    game.ui.hoverLabel = null;
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toLogical(event);
    const button = buttonAt(x, y);
    if (button) {
      game.dispatch(button.action);
      return;
    }
    if (game.ui.paused || game.state.ending) return;
    if (y <= 88 || y >= 688) return;
    const hotspot = hotspotAt(x, y);
    if (!game.ui.panel) {
      if (hotspot) game.openHotspot(hotspot.id);
    } else if (game.ui.panel === 'menu') {
      // Clicking another part of the room switches the menu to it;
      // clicking empty room puts the menu away. No hunting for the ✕.
      if (hotspot && hotspot.id !== game.ui.menuHotspot) game.openHotspot(hotspot.id);
      else if (!hotspot) game.dispatch('close-panel');
    } else if (game.ui.panel === 'journal' || game.ui.panel === 'help') {
      game.dispatch('close-panel'); // reading panels dismiss on outside click
    }
    // Lock panels (keypad/dials) stay until ✕ or Esc, so a stray click
    // never throws away a half-entered code.
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      if (!game.ui.panel && !game.ui.paused && !game.state.ending) {
        game.cycleHotspot(event.shiftKey ? -1 : 1);
      }
      return;
    }
    if (key === 'Escape') { game.dispatch('close-panel'); return; }
    if (key === 'p' || key === 'P') { game.togglePause(); return; }
    if (key === 'm' || key === 'M') { game.dispatch('mute'); return; }
    if (key === 'r' || key === 'R') { game.dispatch('restart'); return; }
    if (game.ui.paused || game.state.ending) return;
    if (key === 'h' || key === 'H') { game.dispatch('hint'); return; }
    if (key === 'i' || key === 'I') { game.dispatch('journal'); return; }
    if (key === '?') { game.dispatch('help'); return; }
    if (game.ui.panel === 'menu') {
      if (key === 'ArrowDown' || key === 'ArrowRight') { event.preventDefault(); game.moveMenuCursor(1); }
      else if (key === 'ArrowUp' || key === 'ArrowLeft') { event.preventDefault(); game.moveMenuCursor(-1); }
      else if (key === 'Enter' || key === ' ') { event.preventDefault(); game.activateFocus(); }
    } else if (game.ui.panel === 'journal') {
      if (key === 'ArrowRight') game.dispatch('journal-page:1');
      else if (key === 'ArrowLeft') game.dispatch('journal-page:-1');
    } else if (game.ui.panel === 'keypad') {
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
      else if (key === 'ArrowUp' || key === 'ArrowDown') {
        event.preventDefault();
        game.dispatch(`final:${game.finalCursor}:${key === 'ArrowUp' ? 1 : -1}`);
      }
    } else if (!game.ui.panel) {
      if (key === '[') game.cycleItem(-1);
      else if (key === ']') game.cycleItem(1);
      else if (key === 'Enter' || key === ' ') { event.preventDefault(); game.activateFocus(); }
    }
  });
}

// Exported for the QA test: last registered wins, so panel buttons beat
// the panel-body blocker registered beneath them.
export function buttonAt(x, y) {
  const buttons = buttonRegistry.buttons;
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}
