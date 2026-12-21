// Room atmosphere, drawn over the furniture and under the UI: fireplace and
// stove glow breathing on the wall, cold storm light from the window, a
// candle halo when the lit candle is in hand, drifting dust in the light,
// floor reflections, and a vignette that keeps the eye on the clock.
// All of it is light, never geometry — hotspots and clues stay untouched.
import { seededRandom } from './draw-helpers.js';

function radialGlow(ctx, x, y, r, inner, outer = 'rgba(0,0,0,0)') {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r);
  glow.addColorStop(0, inner);
  glow.addColorStop(1, outer);
  ctx.fillStyle = glow;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function drawAtmosphere(ctx, state, time, reducedMotion = false) {
  const t = reducedMotion ? 0 : time;
  // fireplace glow, flickering unevenly like real flame light
  const fireFlicker = 0.16 + Math.sin(t * 0.011) * 0.025 + Math.sin(t * 0.023 + 1.7) * 0.02;
  radialGlow(ctx, 138, 520, 330, `rgba(255,150,60,${fireFlicker})`);
  radialGlow(ctx, 138, 545, 150, `rgba(255,190,90,${fireFlicker + 0.1})`);
  // stove ember glow, steadier and smaller
  radialGlow(ctx, 862, 556, 170, `rgba(255,140,55,${0.1 + Math.sin(t * 0.007) * 0.02})`);
  // cold storm light spilling from the window, opposite the fire
  radialGlow(ctx, 138, 228, 300, 'rgba(127,181,205,0.13)');
  const spill = ctx.createLinearGradient(48, 348, 330, 620);
  spill.addColorStop(0, 'rgba(127,181,205,0.10)');
  spill.addColorStop(1, 'rgba(127,181,205,0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(56, 340);
  ctx.lineTo(220, 340);
  ctx.lineTo(360, 640);
  ctx.lineTo(120, 640);
  ctx.closePath();
  ctx.fill();
  // candle in hand: a warm halo low in the frame, following nothing but
  // the player's own light — the room brightens where you stand
  if (state.items.includes('lit-candle')) {
    const candleFlicker = 0.15 + Math.sin(t * 0.017 + 0.6) * 0.03;
    radialGlow(ctx, 640, 640, 430, `rgba(255,184,77,${candleFlicker})`);
  }
  // door light: a thin bright seam once the chain is off
  if (state.flags.doorOpen) {
    radialGlow(ctx, 1240, 276, 260, 'rgba(255,220,160,0.30)');
  }
  // floor reflections: fire and window smeared on the boards
  const reflect = ctx.createLinearGradient(0, 600, 0, 688);
  reflect.addColorStop(0, 'rgba(255,160,70,0.10)');
  reflect.addColorStop(1, 'rgba(255,160,70,0)');
  ctx.fillStyle = reflect;
  ctx.fillRect(52, 600, 190, 88);
  const reflectCold = ctx.createLinearGradient(0, 600, 0, 688);
  reflectCold.addColorStop(0, 'rgba(127,181,205,0.08)');
  reflectCold.addColorStop(1, 'rgba(127,181,205,0)');
  ctx.fillStyle = reflectCold;
  ctx.fillRect(1020, 600, 230, 88);
  // dust motes drifting in the clock's light
  if (!reducedMotion) {
    const rand = seededRandom(2026);
    ctx.fillStyle = 'rgba(255,230,190,0.5)';
    for (let i = 0; i < 42; i++) {
      const baseX = 120 + rand() * 1040;
      const baseY = 120 + rand() * 520;
      const drift = (t * 0.008 * (0.5 + rand())) % 90;
      const mx = baseX + Math.sin(t * 0.0009 + i * 1.7) * 14;
      const my = 120 + ((baseY - 120 + drift) % 540);
      const size = 0.9 + rand() * 1.5;
      ctx.globalAlpha = 0.16 + rand() * 0.3;
      ctx.beginPath();
      ctx.arc(mx, my, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // vignette: corners fall away, the clock stays lit
  const vignette = ctx.createRadialGradient(640, 388, 330, 640, 388, 880);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.75, 'rgba(2,8,10,0.10)');
  vignette.addColorStop(1, 'rgba(2,8,10,0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 88, 1280, 600);
}

// Soft contact shadows under the heavy furniture, drawn before the pieces
// themselves so nothing floats on the floorboards.
export function drawContactShadows(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  const shadows = [
    [138, 566, 104, 13], // fireplace
    [630, 606, 330, 15], // desk
    [862, 602, 86, 11], // stove
    [1000, 582, 62, 10], // washstand
    [1150, 444, 118, 12], // door
    [330, 490, 92, 11], // bookshelf
    [640, 422, 150, 12], // great clock
    [640, 682, 230, 9], // rug
  ];
  for (const [x, y, rx, ry] of shadows) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
