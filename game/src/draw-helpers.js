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
  ctx.font = FONTS.label;
  const w = ctx.measureText(text).width + 22;
  roundedRect(ctx, cx - w / 2, y, w, 22, 5);
  ctx.fillStyle = '#2a2110';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 12);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// Buttons are rebuilt every frame by the renderers; input reads the last
// list. While a panel slides in, main.js sets offsetY to the same
// translation it applies to the canvas, so a button's hit-box is always
// exactly where the player sees it — even mid-animation, even on a fast
// click. Offset is reset to 0 for everything drawn at rest.
export const buttonRegistry = { buttons: [], offsetY: 0 };

export function registerButton(x, y, w, h, action, label = '') {
  buttonRegistry.buttons.push({ x, y: y + buttonRegistry.offsetY, w, h, action, label });
}

export function drawButton(ctx, x, y, w, h, label, options = {}) {
  const { fill = '#24383b', edge = PALETTE.brass, text = PALETTE.textMain, font = FONTS.label, disabled = false } = options;
  roundedRect(ctx, x, y, w, h, 7);
  ctx.fillStyle = disabled ? '#1a2426' : fill;
  ctx.fill();
  ctx.strokeStyle = disabled ? '#4a4232' : edge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = font;
  ctx.fillStyle = disabled ? PALETTE.textDim : text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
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
