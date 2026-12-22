// Small canvas helpers shared by every renderer: rounded panels, wrapped
// text, brass nameplates, and the button registry the input layer hit-tests.
import { PALETTE, FONTS } from './palette.js';

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = PALETTE.panelBg) {
  roundedRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

// Split text into the exact lines wrapText would draw, so callers (and
// the QA test) can prove a message fits its area before it is painted.
export function wrappedLines(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 99) {
  const lines = wrappedLines(ctx, text, maxWidth).slice(0, maxLines);
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return lines.length;
}

// A little brass plate screwed under a lock, so screenshots read at thumbnail
// size: KEYPAD, DIAL SAFE, CHAINED DOOR.
export function nameplate(ctx, cx, y, text) {
  // Sized for the 768x480 contact-sheet thumbnail, not just full screen:
  // 14.5px bold on a near-black plate with a 2px brass edge stays legible
  // at 0.6x, where the old 13px plate dissolved into the wallpaper.
  ctx.font = '700 14.5px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(text).width + 24;
  roundedRect(ctx, cx - w / 2, y, w, 24, 5);
  ctx.fillStyle = '#171106';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 13);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// Buttons are rebuilt every frame by the renderers; input reads the last
// list. While a panel slides in, main.js sets offsetY to the same
// translation it applies to the canvas, so a button's hit-box is always
// exactly where the player sees it — even mid-animation, even on a fast
// click. Offset is reset to 0 for everything drawn at rest.
export const buttonRegistry = { buttons: [], offsetY: 0, hoverAction: null, pressedAction: null };

export function registerButton(x, y, w, h, action, label = '') {
  buttonRegistry.buttons.push({ x, y: y + buttonRegistry.offsetY, w, h, action, label });
}

// A panel's body swallows clicks: only its buttons act. Without this a
// click on menu padding fell through to whatever hotspot lay behind the
// panel and switched menus under the player's finger. Registered before
// the panel's buttons, so the buttons (searched last-first) still win.
export function registerPanelBody(x, y, w, h) {
  registerButton(x, y, w, h, 'panel-body');
}

export function drawButton(ctx, x, y, w, h, label, options = {}) {
  const { fill = '#24383b', edge = PALETTE.brass, text = PALETTE.textMain, font = FONTS.label, disabled = false } = options;
  // Hover lifts the brass, press sinks it: the click is felt before the
  // action lands, so a player never wonders whether the room heard them.
  const pressed = !disabled && options.action && buttonRegistry.pressedAction === options.action;
  const hovered = !disabled && options.action && buttonRegistry.hoverAction === options.action;
  roundedRect(ctx, x, y, w, h, 7);
  ctx.fillStyle = disabled ? '#1a2426' : fill;
  ctx.fill();
  if (pressed || hovered) {
    ctx.fillStyle = pressed ? 'rgba(0,0,0,0.38)' : 'rgba(255,220,140,0.15)';
    ctx.fill();
  }
  ctx.strokeStyle = disabled ? '#4a4232' : (hovered || pressed ? PALETTE.brassBright : edge);
  ctx.lineWidth = hovered || pressed ? 2.5 : 1.5;
  ctx.stroke();
  // Long labels shrink to fit their button instead of spilling past its
  // edge (the foresee/backlight menu rows are the widest in the game).
  ctx.font = font;
  const labelWidth = ctx.measureText(label).width;
  if (labelWidth > w - 16) {
    const size = parseFloat(font.match(/([\d.]+)px/)?.[1] ?? 13);
    ctx.font = font.replace(/[\d.]+px/, `${Math.max(9, size * (w - 16) / labelWidth).toFixed(1)}px`);
  }
  ctx.fillStyle = disabled ? PALETTE.textDim : text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + (pressed ? 2 : 1));
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (!disabled && options.action) registerButton(x, y, w, h, options.action, label);
}

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
