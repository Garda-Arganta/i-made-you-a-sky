// Start-up: build the world behind the Hello screen, then run one render loop driven by scroll.
import { initScroll, unlockScroll, jumpTo, progress, pageProgress, lenis, updateProgress, stageMarks } from './scroll.js';
import { initUI, updateUI, setStarCount, text, buildTour, openCard, initApodToday, rewrite } from './ui.js';
import { startMusic, chime, motionSound } from './audio.js';
import { state } from './state.js';
import { createRenderer } from './world/renderer.js';
import { createSky, raDecDir } from './world/sky.js';
import { createPicker } from './world/picking.js';
import { createMemories } from './world/memories.js';
import { createCore } from './world/core.js';
import { createMilkyWay } from './world/milkyway.js';
import { createRosette } from './world/rosette.js';
import { createEpsilonGlow, createTeapot } from './world/sagittarius.js';
import { createCameraRig, tourWindows } from './world/camera.js';
import { sparkle, createFx } from './world/effects.js';
import { Color, Vector3 } from 'three';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Tunables: Scene 2 choreography (scene progress 0–1) ──
const S2 = {
  epsilonIn: [0.05, 0.5],     // Part A: her star fades in
  magFrom: -1.6,              // Part B: sky fills from this magnitude…
  magTo: 6.6,                 // …down to this one (naked-eye limit)
  fillEnd: 0.85,              // share of Part B used to fill the sky
  milkyWayIn: [0.25, 1.0],    // Part B: Milky Way brightens
  teapotBoost: [0.55, 1.0],   // Part C: the 8 stars stand out as the overview arrives
  raysAtOverview: 0.35,       // Epsilon's rays shrink once the sky is full…
  epsilonSize: 170,           // …and her glow goes from this size (px)…
  epsilonSizeAtOverview: 110, // …to this one
  smallerAfterFill: [0.85, 1],// Part B: once every star is out, stars shrink from medium to small
  smallStars: 0.62,           // size of the stars after the sky is full (1 = medium)
  dimWhileChoosing: 0.78,     // 3C: how much the other stars and the Milky Way dim, so the 8 stand out
  nightIn: [0.1, 0.9],        // Part B: background turns from black to a night only just off black
};
const BLACK = new Color('#000000'), NIGHT = new Color('#010206');

// ── Tunables: Scene 3 (scene progress 0–1) ──────────────
const S3 = {
  epsilonGlowOut: 0.04,       // 3A: the opening glow on Epsilon fades as the tour starts…
  epsilonGlowBack: [0.5, 1],  // 3B: …and returns at the overview
  namesFrom: 0.35,            // 3B: each star's name appears, just before the lines join them
  linesDraw: [0.5, 0.92],     // 3B: Teapot lines draw in, one by one
  pickWhile: [0.005, 0.98],   // 3C: stars are clickable inside this part of the scene
  lockAt: 0.5,                // 3C: where scrolling stops if the continue rule isn't met yet
  leanSpeed: 2.5,             // 3C: how quickly the view leans toward an opened star
  hiddenStar: [268.3, -29.4], // RA, Dec: just beyond the spout, toward Antares
};

// ── Tunables: Scenes 4–5 (scene progress 0–1) ───────────
const S45 = {
  linesFade: [0, 0.2],        // 4: Teapot lines undraw as the planets come
  milkyWayOut: [0, 0.15],     // 4: the Milky Way fades almost away, so the planets sit on clear black
  planetsPick: [0.05, 0.98],  // 4: planets clickable
  epsilonGlowOut: [0.05, 0.2],// 5: Epsilon's glow fades as we turn away
  skyHideAt: 0.45,            // 5: nearby stars are left behind after the jump
  milkyWayDim: [0.1, 0.45],   // 5: the Milky Way from Earth fades as we leave
  coreIn: [0.25, 0.5],
  travel: 4000,               // 5: how far the streaks rush during the jump
  sgrIn: [0.55, 0.75],        // 5: Sagittarius A* and its label appear
  sgrPick: [0.6, 0.95],
};

// ── Tunables: Scenes 6–7 (scene progress 0–1) ───────────
const S67 = {
  wordsIn: [0.4, 0.46],       // 6: the birthday block fades in after today's sky…
  nameAt: 0.46,               // …"Salma..." writes itself (about 2 seconds, like "Hello!")…
  titleAt: 0.68,              // …and after more scrolling "Happy Birthday" and the congratulation follow
  resetBelow: 0.4,            // scrolling back above this resets them, so they write again
  wordsOut: [0, 0.12],        // 7: the words make way for the letter and the wish
  yearStarsDelay: 0.5,        // seconds after the wish before the 22 stars start (all lit within the 5 s)
  yearStarsStep: 0.15,
  leave: [0, 0.12],           // 8: the letter and the wish step aside
  rosetteIn: [0.04, 0.4],     // 8: the Rosette Nebula fades in…
  rosetteGrow: [0, 0.85],     // …and grows as she scrolls…
  rosetteSize: [0.3, 0.95],   // …from this size to this one (share of the screen height)
  coreDim: 0.85,              // 8: how much the galaxy's heart dims behind it
};
// ─────────────────────────────────────────────────────────

const CURSOR_LEAN = 0.05;   // radians the view leans toward the cursor at the screen edge
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

const SGR = await (await fetch('data/sagittarius.json')).json();
buildTour(SGR, tourWindows(SGR.stars.map((s) => s.weight)));
initUI();
initApodToday();

const credit = document.createElement('p');
credit.className = 'meta';
credit.textContent = text('ui.catalogueCredit');
initScroll(document.getElementById('track'), [credit]);

const openBtn = document.getElementById('open');
// Progress rail on the right: a thin line that fills, with a small dot where each stage begins
const rail = document.getElementById('rail');
const railFill = rail.querySelector('.rail-fill');
const railDots = stageMarks().map(() => rail.appendChild(document.createElement('b')));
const placeDots = () => stageMarks().forEach((m, i) => { railDots[i].style.top = `${m * 100}%`; railDots[i].dataset.mark = m; });
placeDots();
addEventListener('resize', placeDots);

let world = null;
try {
  world = await buildWorld();
} catch (err) {
  console.warn('3D sky unavailable, using the simple background.', err);
  document.body.classList.add('no-webgl');
}

// ── Scene 3C: she chooses ───────────────────────────────
const STAR_IDS = SGR.stars.map((s) => s.key);
const rule = window.CONTENT.extras?.continueRule;
const need = rule === 'all' ? STAR_IDS.length : Number(rule) || 0;  // 0 = free
const openedEl = document.getElementById('opened-count');
const showOpened = () => { openedEl.textContent = `${text('ui.openedCounter')}: ${state.openedCount(STAR_IDS)} / ${STAR_IDS.length}`; };
showOpened();

let leanGoal = 0;
// Without WebGL, click areas sit at fixed screen spots: the Teapot from the reference star map (% of the screen).
const FALLBACK_STARS = { alnasl: [68.6, 42.6], kausMedia: [59.6, 39.7], kausBorealis: [55.6, 17.8], phi: [44.5, 25.6], nunki: [38.4, 22.1], tau: [31.4, 28.9], ascella: [34.4, 39.9], epsilon: [57.3, 62.2] };
const screenAt = (xPct, yPct) => new Vector3(xPct / 50 - 1, 1 - yPct / 50, 0);
const picker = createPicker(document.getElementById('picks'), [
  ...SGR.stars.map((s, i) => ({ id: s.key, i, name: text(`stars.${i}.name`), position: world ? world.sky.teapotPos[s.id] : screenAt(...FALLBACK_STARS[s.key]), cls: s.key === 'epsilon' ? 'eps' : '' })),
  { id: 'hidden', i: 8, name: text('ui.hiddenStar'), position: world ? raDecDir(...S3.hiddenStar).multiplyScalar(60) : screenAt(76, 47), cls: 'hidden-star', label: false },
], (t) => {
  state.open(t.id);
  picker.mark(t.id);
  showOpened();
  chime(t.i);
  if (world) world.rig.lean.target.copy(t.position);
  leanGoal = 1;
  lenis.stop();
  const body = t.id === 'hidden' ? text('hiddenStar.message') : text(`stars.${t.i}.message`);
  openCard(t.id === 'hidden' ? '' : t.name, body, () => { leanGoal = 0; lenis.start(); });
});
[...STAR_IDS, 'hidden'].filter(state.isOpened).forEach(picker.mark);  // rings survive a reload

// ── Scenes 4–5: memory planets and Sagittarius A* ───────
const memories = (window.CONTENT.memories || []).slice(0, 5);
const planetSpots = world ? world.mem.positions : memories.map((m, k) => screenAt(memories.length === 1 ? 50 : 22 + (56 * k) / (memories.length - 1), 50 + (k % 2 ? 8 : -8)));
const planetPicker = createPicker(document.getElementById('planet-picks'),
  planetSpots.map((position, k) => ({ id: `memory${k}`, i: k, name: text(`memories.${k}.title`), position, cls: 'planet' })),
  (t) => {
    chime(t.i + 3);
    lenis.stop();
    openCard(t.name, text(`memories.${t.i}.story`), () => lenis.start(), memories[t.i]?.photo);
  });
const sgrPicker = createPicker(document.getElementById('sgr-picks'),
  [{ id: 'sgr', i: 0, name: text('ui.sgrLabel'), position: world ? world.core.centre : screenAt(50, 42), cls: 'sgr' }],
  (t) => {
    chime(5);
    lenis.stop();
    openCard(t.name, text('s5.sgrLine'), () => lenis.start());
  });
const tourCards = [...document.querySelectorAll('.tour-card')];
const tourLink = document.getElementById('tour-link');
const tourLinkLine = tourLink.querySelector('line'), tourLinkDot = tourLink.querySelector('circle');
const starOnScreen = new Vector3();

// ── Scenes 6–7: "Salma..." then Happy Birthday, the letter, the wish ──
const fx = createFx(document.getElementById('fx'));  // meteors
const bday = document.getElementById('birthday');
const bdayName = bday.querySelector('.bday-name');
const bdayRest = [bday.querySelector('.bday-title'), bday.querySelector('.bday-congrats')];

const s7el = document.getElementById('s7');
if (window.CONTENT.extras?.show22Stars) {
  const years = s7el.querySelector('.years');
  for (let i = 0; i < 22; i++) {  // one star per year, in an arc above the letter
    const a = Math.PI * (1.12 + 0.76 * (i / 21));
    const star = document.createElement('i');
    star.style.left = `${50 + 48 * Math.cos(a)}%`;
    star.style.top = `${46 + 34 * Math.sin(a)}%`;
    star.style.animationDelay = `${S67.yearStarsDelay + i * S67.yearStarsStep}s`;
    years.append(star);
  }
}
// "Send a star back": opens WhatsApp with a ready message, to your number if it's set (otherwise she picks the chat)
const wa = (window.CONTENT.extras?.whatsappNumber || '').replace(/\D/g, '');
document.querySelector('.send-star').href = `https://wa.me/${wa}?text=${encodeURIComponent(text('extras.whatsappMessage'))}`;
document.getElementById('wish').addEventListener('click', (e) => {
  e.stopPropagation();
  s7el.classList.add('wished');
  document.getElementById('envelope').classList.add('show');
  if (!reduced) fx.shower(performance.now() / 1000);
  [0, 2, 4].forEach((n, k) => setTimeout(() => chime(n), k * 260));
});
// After the wish: an envelope that shakes until she opens it; the letter opens over the sky
const letterEl = document.getElementById('letter');
document.getElementById('envelope').addEventListener('click', (e) => {
  e.stopPropagation();
  s7el.classList.add('read');
  e.currentTarget.classList.add('read');
  letterEl.showModal();
  document.getElementById('restart').hidden = false;  // once she's read the letter, she can watch it all again
  chime(4);
});
document.getElementById('restart').addEventListener('click', () => location.reload());  // reload always starts from the top
let notified = false;
letterEl.querySelector('.paper-check input').addEventListener('change', (e) => {
  if (!e.target.checked) return;
  document.getElementById('envelope').classList.add('opened');  // stays open even if she unticks
  const topic = window.CONTENT.extras?.notifyTopic;
  if (topic && !notified) {  // once per visit, so ticking on and off doesn't spam your phone
    notified = true;
    fetch(`https://ntfy.sh/${topic}`, { method: 'POST', body: `${window.CONTENT.name || 'She'} ticked "I've read it" 💌`, keepalive: true }).catch(() => {});
  }
});
letterEl.querySelector('.paper-back').addEventListener('click', () => letterEl.close());
letterEl.addEventListener('click', (e) => { if (e.target === letterEl) letterEl.close(); });  // tap outside the paper

openBtn.querySelector('.label').textContent = text('ui.open');
openBtn.disabled = false;
openBtn.addEventListener('click', () => open(true), { once: true });

function open(withMusic) {
  openBtn.classList.add('used');  // "Hello!" stays and scrolls away with the page
  if (withMusic) startMusic();
  unlockScroll();
}

// Click anywhere in space (once the story is open): a bright burst of sparkles and a soft chime.
addEventListener('click', (e) => {
  if (document.body.classList.contains('locked') || e.target.closest('button, a, dialog')) return;
  sparkle(e.clientX, e.clientY);
  chime(Math.floor(Math.random() * 9), 0.045);
});

// The view leans gently toward the cursor (mouse only; not on touch or with reduced motion)
const lean = { x: 0, y: 0, tx: 0, ty: 0 };
if (!reduced && matchMedia('(pointer: fine)').matches) {
  addEventListener('pointermove', (e) => {
    lean.tx = (e.clientX / innerWidth) * 2 - 1;
    lean.ty = (e.clientY / innerHeight) * 2 - 1;
  });
}

// Review helper: index.html?scene=s2c&p=1 skips "Hello!" and jumps to that point.
const params = new URLSearchParams(location.search);
if (params.has('scene')) {
  open(false);
  jumpTo(params.get('scene'), +(params.get('p') || 0));
}

async function buildWorld() {
  const canvas = document.getElementById('sky');
  const r = createRenderer(canvas);  // throws without WebGL
  const sky = await createSky('data/stars.bin', reduced);
  const mw = createMilkyWay();
  const eps = createEpsilonGlow(sky.teapotPos[8]);
  const rig = createCameraRig(r.camera, sky.teapotPos, SGR);
  const teapot = createTeapot(sky.teapotPos, SGR);
  const mem = createMemories(Math.min(5, (window.CONTENT.memories || []).length), rig.centreDir);
  const core = createCore();
  const rosette = createRosette();
  r.scene.add(mw.group, sky.points, teapot.group, mem.group, core.group, eps.glow, rosette.mesh);


  rig.update(progress);
  r.render(0);  // compile shaders while "Hello!" is showing
  return { r, sky, mw, eps, rig, teapot, mem, core, rosette };
}

// ── Quality levels: if frames run slow, step down (never back up, so it doesn't flicker) ──
const QUALITY = {
  pixelRatio: [2, 1.5, 1],   // capped by the screen's own
  particles: [1, 0.6, 0.45],  // share of Milky Way and galaxy-core particles drawn
  bloom: [true, true, true],   // glow always on: the old 0.75 + no-bloom level looked blurry
  minFps: 40,
  sampleSeconds: 2.5,
  startLevel: matchMedia('(pointer: coarse)').matches || innerWidth < 760 ? 1 : 0,  // phones start lighter
};
let quality = -1, qFrames = 0, qTime = 0;
function applyQuality(level) {
  quality = level;
  const { r, sky, mw, eps, core } = world;
  r.setPixelRatio(Math.min(devicePixelRatio, QUALITY.pixelRatio[level]));
  const pr = r.renderer.getPixelRatio();
  sky.uniforms.uPixelRatio.value = pr;
  mw.pixelRatio.value = pr;
  eps.uniforms.uPixelRatio.value = pr;
  core.pixelRatio.value = pr;
  r.bloom.enabled = QUALITY.bloom[level];
  [mw.group, core.group].forEach((g) => g.traverse((o) => {
    if (o.isPoints && o.geometry.attributes.position.count > 20000) {
      o.geometry.setDrawRange(0, Math.floor(o.geometry.attributes.position.count * QUALITY.particles[level]));
    }
  }));
}
if (world) applyQuality(QUALITY.startLevel);
function watchQuality(t, dt) {
  if (progress.s2a <= 0 || document.hidden || quality >= QUALITY.pixelRatio.length - 1) return;  // measure once the 3D sky is on
  qFrames++;
  qTime += dt;
  if (qTime < QUALITY.sampleSeconds) return;
  if (qFrames / qTime < QUALITY.minFps) applyQuality(quality + 1);
  qFrames = 0;
  qTime = 0;
}

let lastT = 0;
// The guide in the bottom-right corner: one line saying what she can do right now
const guideEl = document.getElementById('guide');
const GUIDE_SCENES = [['s8', 's8'], ['s7', 's7'], ['s6', 's6'], ['s5', 's5'], ['s4', 's4'], ['s3c', 's3c'], ['s3b', 's3b'], ['s3a', 's3a'], ['s2a', 's2'], ['s1', 's1'], ['s0', 'start']];
let guideKey = '';
function updateGuide() {
  let key = 'hello';
  if (document.documentElement.classList.contains('gated')) key = 'gate';
  else if (openBtn.classList.contains('used')) {
    key = (GUIDE_SCENES.find(([id]) => progress[id] > 0.02) || [, 'start'])[1];
    if (key === 's3c' && need && state.openedCount(STAR_IDS) < need) key = 'continue';
    if (key === 's7' && s7el.classList.contains('wished')) key = s7el.classList.contains('read') ? 'read' : 'wished';
    if (letterEl.open) key = 'letter';
    if (document.getElementById('card').open) key = 'card';
  }
  if (key === guideKey) return;
  guideKey = key;
  guideEl.classList.add('swap');  // fade out, change the words, fade back in
  setTimeout(() => {
    guideEl.textContent = key === 'continue' ? text('ui.continueHint').replace('{n}', need) : text(`guide.${key}`);
    guideEl.classList.remove('swap');
  }, 300);
}

let lastPP = 0;
function frame(ms) {
  const t = ms / 1000;
  const dt = Math.min(0.1, t - lastT);
  lastT = t;
  updateProgress(dt);
  updateUI(progress);
  updateGuide();

  // Continue rule: hold her in 3C until enough stars are open
  if (need && progress.s3c > S3.lockAt && state.openedCount(STAR_IDS) < need) jumpTo('s3c', S3.lockAt);
  const pp = pageProgress();
  // Sound of the sky moving: how fast the story glides, in screen heights × 100 per second
  if (dt > 0) motionSound(((pp - lastPP) * (document.documentElement.scrollHeight - innerHeight)) / innerHeight * 100 / dt);
  lastPP = pp;
  railFill.style.transform = `scaleY(${pp})`;
  for (const d of railDots) d.classList.toggle('lit', pp >= d.dataset.mark - 0.002);

  // Scenes 6–7: "Salma..." writes first; more scrolling brings "Happy Birthday" and the congratulation.
  // Scrolling back above the block resets it, so it writes again. Meteors are drawn on the 2D canvas.
  const { s6, s7 } = progress;
  s7el.style.setProperty('--leave', smooth(...S67.leave, progress.s8).toFixed(3));
  bday.style.opacity = smooth(...S67.wordsIn, s6) * (1 - smooth(...S67.wordsOut, s7));
  if (s6 >= S67.nameAt) bdayName.classList.add('play');
  if (s6 >= S67.titleAt) bdayRest.forEach((el) => el.classList.add('play'));
  if (s6 < S67.resetBelow) [bdayName, ...bdayRest].forEach((el) => { if (el.classList.contains('play')) rewrite(el); });
  fx.draw(t);

  // Click areas and the glow are plain HTML, so they also work in the no-WebGL fallback
  const cam = world ? world.r.camera : null;
  const { s3b, s3c, s4, s5 } = progress;
  picker.update(cam, s3c > S3.pickWhile[0] && s3c < S3.pickWhile[1], s3b > S3.namesFrom && s3c <= S3.pickWhile[0]);
  planetPicker.update(cam, s4 > S45.planetsPick[0] && s4 < S45.planetsPick[1]);
  sgrPicker.update(cam, s5 > S45.sgrPick[0] && s5 < S45.sgrPick[1]);
  if (world) watchQuality(t, dt);

  // 3A: a thin line from the tour card's glass box to its star
  let card = null, cardO = 0;
  if (world && progress.s3a > 0 && progress.s3a < 1) {
    tourCards.forEach((c, k) => { const o = +c.style.opacity || 0; if (o > cardO) { cardO = o; card = k; } });
  }
  tourLink.style.opacity = cardO;
  if (card !== null && cardO > 0.01) {
    starOnScreen.copy(world.sky.teapotPos[SGR.stars[card].id]).project(world.r.camera);
    const sx = ((starOnScreen.x + 1) / 2) * innerWidth, sy = ((1 - starOnScreen.y) / 2) * innerHeight;
    const box = tourCards[card].querySelector('.tour-text').getBoundingClientRect();
    const bx = box.right, by = box.top + 24;
    const len = Math.hypot(sx - bx, sy - by), gap = Math.min(70, len * 0.3);  // stop short of the star's glow
    const ex = sx - ((sx - bx) / len) * gap, ey = sy - ((sy - by) / len) * gap;
    tourLinkLine.setAttribute('x1', bx); tourLinkLine.setAttribute('y1', by);
    tourLinkLine.setAttribute('x2', ex); tourLinkLine.setAttribute('y2', ey);
    tourLinkDot.setAttribute('cx', ex); tourLinkDot.setAttribute('cy', ey);
  }

  if (world) {
    const { r, sky, mw, eps, rig, teapot, mem, core, rosette } = world;
    const { s2a, s2b, s2c, s3a, s3b, s4, s5, s6, s7 } = progress;

    // Part A: one star
    const epsIn = smooth(...S2.epsilonIn, s2a);
    sky.uniforms.uEpsilon.value = epsIn;
    // the flat opening glow would cover Epsilon's 3D close-up, so it steps aside during the tour
    const glowVisible = s3b > 0 ? smooth(...S3.epsilonGlowBack, s3b) : 1 - smooth(0, S3.epsilonGlowOut, s3a);
    eps.uniforms.uIntensity.value = epsIn * glowVisible * (1 - smooth(...S45.epsilonGlowOut, s5));
    eps.uniforms.uRays.value = lerp(1, S2.raysAtOverview, smooth(...S2.smallerAfterFill, s2b));
    eps.uniforms.uSize.value = lerp(S2.epsilonSize, S2.epsilonSizeAtOverview, smooth(...S2.smallerAfterFill, s2b));
    sky.uniforms.uSizeScale.value = lerp(1, S2.smallStars, smooth(...S2.smallerAfterFill, s2b));
    // 3C: like dark glass over the sky, everything but the 8 stars dims while she chooses
    const dim = S2.dimWhileChoosing * smooth(...S3.linesDraw, s3b) * (1 - smooth(...S45.linesFade, s4));
    sky.uniforms.uDimOthers.value = dim;

    // Part B: the sky fills, brightest first
    const limit = s2b > 0 ? lerp(S2.magFrom, S2.magTo, smooth(0, S2.fillEnd, s2b)) : -3;
    sky.uniforms.uMagLimit.value = limit;
    setStarCount(Math.max(epsIn > 0.5 ? 1 : 0, sky.countVisible(limit)));
    const mwOut = Math.max(0.92 * smooth(...S45.milkyWayOut, s4), 0.7 * smooth(...S45.milkyWayDim, s5));
    mw.reveal.value = smooth(...S2.milkyWayIn, s2b) * (1 - mwOut) * (1 - dim);
    sky.points.visible = s5 < S45.skyHideAt;
    r.scene.background.lerpColors(BLACK, NIGHT, smooth(...S2.nightIn, s2b));

    // Part C: the journey
    sky.uniforms.uTeapotBoost.value = smooth(...S2.teapotBoost, s2c);

    rig.lean.amt += (leanGoal - rig.lean.amt) * Math.min(1, dt * S3.leanSpeed);
    rig.update(progress, reduced ? 0 : t);
    lean.x += (lean.tx - lean.x) * Math.min(1, dt * 3);
    lean.y += (lean.ty - lean.y) * Math.min(1, dt * 3);
    r.camera.rotateY(-lean.x * CURSOR_LEAN);  // a degree or two toward the cursor
    r.camera.rotateX(-lean.y * CURSOR_LEAN * 0.7);
    // Scene 3: close-up stars follow the camera; lines draw in at the zoom-out
    teapot.update(r.camera, reduced ? 0 : t);
    teapot.setLines(s4 > 0 ? 1 - smooth(...S45.linesFade, s4) : smooth(...S3.linesDraw, s3b));
    // Scenes 4–5: planets, the jump, the core, into the light
    mem.update(reduced ? 0 : t, smooth(0, 0.15, s4) * (1 - smooth(0.05, 0.15, s5)));
    core.update(r.camera, {
      reveal: smooth(...S45.coreIn, s5) * (1 - S67.coreDim * smooth(...S67.rosetteIn, progress.s8)),
      streak: reduced ? 0 : rig.out.streak,
      travel: s5 * S45.travel,
      sgr: smooth(...S45.sgrIn, s5),
    }, t);
    mw.followCamera(r.camera);
    // Scene 8: the Rosette blooms in front of us
    rosette.update(smooth(...S67.rosetteIn, progress.s8), lerp(...S67.rosetteSize, smooth(...S67.rosetteGrow, progress.s8)), reduced ? 0 : t);
    sky.uniforms.uTime.value = t;
    eps.uniforms.uTime.value = reduced ? 0 : t;
    r.render(t);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
