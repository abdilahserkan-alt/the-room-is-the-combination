// Procedural WebAudio: ticks, keypad beeps, dial clicks, the chain, and the
// chime. No audio files, no network — oscillators and filtered noise only.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, duration, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  const start = audio.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp).connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function noiseBurst(duration, gain = 0.05, filterFreq = 1800) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  const buffer = audio.createBuffer(1, audio.sampleRate * duration, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const amp = audio.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(audio.destination);
  source.start();
}

export const sounds = {
  click: () => tone(660, 0.06, 'triangle', 0.05),
  pickup: () => { tone(520, 0.09, 'triangle', 0.06); tone(780, 0.12, 'triangle', 0.05, 0.07); },
  keypad: (digit) => tone(440 + Number(digit || 0) * 40, 0.09, 'square', 0.035),
  dialTurn: () => noiseBurst(0.05, 0.04, 2400),
  lockOpen: () => { noiseBurst(0.18, 0.09, 900); tone(196, 0.5, 'sine', 0.1, 0.05); tone(392, 0.6, 'sine', 0.07, 0.12); },
  lockRefuse: () => { tone(140, 0.25, 'sawtooth', 0.05); tone(110, 0.3, 'sawtooth', 0.05, 0.1); },
  chain: () => { noiseBurst(0.3, 0.08, 3200); noiseBurst(0.22, 0.06, 2100); },
  chime: () => { tone(98, 2.4, 'sine', 0.16); tone(147, 2.0, 'sine', 0.08, 0.02); tone(196, 1.6, 'sine', 0.05, 0.04); },
  tick: () => noiseBurst(0.03, 0.025, 4000),
  combine: () => { tone(440, 0.1, 'triangle', 0.06); tone(660, 0.14, 'triangle', 0.06, 0.08); },
};
