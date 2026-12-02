// Smooth scroll. Lenis smooths the page scroll; on top of that, the story follows a second, softer
// "story position" that glides after the scroll, so one trackpad swipe plays like an animation and
// scrolling back plays it fully in reverse (PLAN.md test_2). Each scene gets a 0–1 progress from it.
import Lenis from 'lenis';
import { gsap } from 'gsap';

// ── Tunables ─────────────────────────────────────────────
// Scene lengths in vh (100vh = one screen).
export const SCENES = [
  ['s0', 60],    // "Hello!": shorter than the screen, so Mimas is already arriving while Hello slides away
  ['s1', 120],   // the day you arrived (APOD 2004)
  ['s2a', 80],   // one star
  ['s2b', 130],  // the sky fills
  ['s2c', 160],  // the journey to the Sagittarius overview
  ['s3a', 645],  // the tour: 75vh per star × the stop weights in data/sagittarius.json (total 8.6)
  ['s3b', 120],  // the zoom-out back to the Teapot, lines draw in
  ['s3c', 150],  // she chooses: stars are clickable here
  ['s4', 170],   // our memories: planets drift past
  ['s5', 300],   // the heart of the galaxy
  ['s6', 180],   // the sky today (birthday APOD) + Happy Birthday
  ['s7', 130],   // the letter and the wish
  ['s8', 220],   // the Rosette Nebula blooms, then the last words and "Send a star back"
];
// The dots on the progress rail: where each stage of the story begins.
export const STAGES = ['s0', 's1', 's2a', 's3a', 's4', 's5', 's6', 's7', 's8'];
const LENIS_LERP = 0.07;   // page scroll smoothing (lower = smoother)
const GLIDE = 0.45;        // seconds the story takes to catch up with the scroll (higher = floatier)
// ─────────────────────────────────────────────────────────

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const progress = Object.fromEntries(SCENES.map(([id]) => [id, 0]));
export const sections = {};
export let lenis;
let storyY = 0;  // the gliding story position, in px

// Always start from the beginning, even on reload in the same tab.
history.scrollRestoration = 'manual';
scrollTo(0, 0);

export function initScroll(track, endContent) {
  for (const [id, vh] of SCENES) {
    const s = document.createElement('section');
    s.dataset.scene = id;
    s.style.height = vh + 'vh';
    track.append(s);
    sections[id] = s;
  }
  // Last screen: lets the final scene reach progress 1, holds credits.
  const end = document.createElement('section');
  end.className = 'track-end';
  end.style.height = '100vh';
  end.append(...endContent);
  track.append(end);

  lenis = new Lenis({ lerp: reduced ? 1 : LENIS_LERP, smoothWheel: !reduced, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.scrollTo(0, { immediate: true, force: true });
  lenis.stop();  // Scene 0: locked until "Open"
}

// Called once per frame: glide the story toward the scroll, then work out each scene's progress.
export function updateProgress(dt) {
  const target = lenis ? lenis.animatedScroll : 0;
  storyY = reduced ? target : storyY + (target - storyY) * (1 - Math.exp(-dt / GLIDE));
  if (Math.abs(target - storyY) < 0.05) storyY = target;
  for (const [id] of SCENES) {
    const s = sections[id];
    progress[id] = Math.min(1, Math.max(0, (storyY - s.offsetTop) / s.offsetHeight));
  }
}

export function unlockScroll() {
  document.body.classList.remove('locked');
  lenis.start();
  lenis.resize();
}

// Jump to a point inside a scene (used by return visits and by ?scene= for reviewing). No glide.
export function jumpTo(id, p = 0) {
  const s = sections[id];
  if (!s) return;
  const y = s.offsetTop + p * s.offsetHeight;
  lenis.scrollTo(y, { immediate: true, force: true });
  storyY = y;
}

const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
export const pageProgress = () => Math.min(1, storyY / maxScroll());
// Where each stage starts, as a share of the whole page (for the rail's dots).
export const stageMarks = () => STAGES.map((id) => Math.min(1, sections[id].offsetTop / maxScroll()));
