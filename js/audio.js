// Music ("Saturn" by Sleeping At Last: starts on "Open" with a slow fade-in) and the sound switch.
import { text } from './ui.js';

// ── Tunables ─────────────────────────────────────────────
const SONG = 'assets/audio/song.m4a';
const VOLUME = 0.85;       // the song is recorded softly, so it sits fairly high
const START_AT = 0;        // seconds: song.m4a is already trimmed to start at the original 2:05 (song.mp3)
const FADE_IN_MS = 6000;   // a slow rise, like the first light
const SWITCH_FADE_MS = 900;  // sound off / on fades instead of cutting
// ─────────────────────────────────────────────────────────

const song = new Audio(SONG);
// Loop back to 2:05, not to the very beginning
song.addEventListener('ended', () => { song.currentTime = START_AT; song.play().catch(() => {}); });
song.preload = 'auto';

// Fade the song to a volume over `ms`; a newer fade replaces an older one
let fadeId = 0;
function fadeTo(target, ms, done) {
  const id = ++fadeId, from = song.volume, t0 = performance.now();
  const step = (t) => {
    if (id !== fadeId) return;
    const k = Math.min(1, (t - t0) / ms);
    song.volume = from + (target - from) * k * k * (3 - 2 * k);
    if (k < 1) requestAnimationFrame(step); else done?.();
  };
  requestAnimationFrame(step);
}

export function startMusic() {
  startMotionSound();  // "Open" is a tap, so the browser allows sound from here on
  const btn = document.getElementById('mute');
  btn.hidden = false;
  setLabel(btn);
  song.volume = 0;
  if (song.readyState >= 1) song.currentTime = START_AT;
  else song.addEventListener('loadedmetadata', () => { song.currentTime = START_AT; }, { once: true });
  song.play().then(() => fadeTo(VOLUME, FADE_IN_MS)).catch(() => { /* no song file, or blocked: the site works silently */ });

  btn.onclick = (e) => {
    e.stopPropagation();  // not a click on the sky: no sparkle
    off = !off;
    fadeTo(off ? 0 : VOLUME, SWITCH_FADE_MS);
    setLabel(btn);
  };
}
let off = false;  // the sound switch: silences the song (with a fade), the chimes and the wind
const isOff = () => off;

// A soft bell when a star opens, made in code (no file). `step` picks a note, so each star sings its own.
const CHIME_VOLUME = 0.09;
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19];  // pentatonic: any two sound good together
let ctx;
export function chime(step = 0, volume = CHIME_VOLUME) {
  if (isOff()) return;
  try { ctx ||= new AudioContext(); } catch { return; }
  const t = ctx.currentTime;
  const base = 784 * Math.pow(2, NOTES[step % NOTES.length] / 12);
  const out = ctx.createGain();
  out.gain.value = volume;
  out.connect(ctx.destination);
  [[1, 1, 2.4], [2, 0.35, 1.6], [3.01, 0.15, 0.9]].forEach(([mult, amp, decay]) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = base * mult;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + decay + 0.05);
  });
}

// Wind while the sky moves, made in code: deep, smooth noise through a soft resonant filter that slowly
// sways (so it sounds like a breath of wind, not static). Louder and higher the faster she scrolls.
const MOTION = {
  volume: 0.18,   // loudest it gets (kept under the song)
  fullAt: 120,    // scroll speed (screen heights × 100 per second) that gives full volume
  low: 260,       // Hz: the wind's pitch when slow (laptop speakers barely play lower)…
  high: 950,      // …and when fast
  sway: 90,       // Hz the pitch drifts up and down on its own, like gusts
};
let motion = null;
function startMotionSound() {
  try { ctx ||= new AudioContext(); } catch { return; }
  ctx.resume?.();
  // Brown noise (deep, no hiss), with the loop's end blended into its start so it never clicks
  const len = ctx.sampleRate * 6, fade = ctx.sampleRate;
  const raw = new Float32Array(len + fade);
  let b = 0;
  for (let i = 0; i < raw.length; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; raw[i] = b * 3.5; }
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = i < fade ? raw[i] * (i / fade) + raw[len + i] * (1 - i / fade) : raw[i];
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 3;  // a little resonance: the "whoo" of wind
  filter.frequency.value = MOTION.low;
  const lfo = ctx.createOscillator(), lfoAmt = ctx.createGain();
  lfo.frequency.value = 0.13;
  lfoAmt.gain.value = MOTION.sway;
  lfo.connect(lfoAmt).connect(filter.frequency);
  lfo.start();
  const gain = ctx.createGain();
  gain.gain.value = 0;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  motion = { filter, gain, last: 0 };
}
// Called every frame with how fast the story is moving (screen heights × 100 per second)
export function motionSound(speed) {
  if (!motion) return;
  const k = Math.min(1, Math.abs(speed) / MOTION.fullAt);
  const level = isOff() ? 0 : MOTION.volume * k * (2 - k);  // eases in, so slow drifts stay quiet
  if (Math.abs(level - motion.last) < 0.002) return;
  motion.last = level;
  motion.gain.gain.setTargetAtTime(level, ctx.currentTime, 0.25);  // swells and settles gently
  motion.filter.frequency.setTargetAtTime(MOTION.low + (MOTION.high - MOTION.low) * k, ctx.currentTime, 0.35);
}

function setLabel(btn) {
  btn.setAttribute('aria-pressed', String(isOff()));
  btn.classList.toggle('off', isOff());
  btn.querySelector('.mute-label').textContent = isOff() ? text('ui.soundOff') : text('ui.soundOn');
}
