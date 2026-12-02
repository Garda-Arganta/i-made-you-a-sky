// Text from content.js, scroll-timed reveals, the APOD flip, counters.
const C = window.CONTENT;
const D = window.CONTENT_DEFAULTS || {};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Tunables ─────────────────────────────────────────────
const FADE = 0.14;     // share of a beat's window spent fading in / out
const DRIFT = 14;      // px a line drifts up while fading in
const LETTER_STEP = 0.16;  // seconds between letters in "Hello!"
const WORD_STEP = 0.22;    // seconds between words in the line under it
// ─────────────────────────────────────────────────────────

const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
export const text = (key) => get(C, key) || get(D, key) || '';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

let beats = [];

// Writing effect: split text into letters (or words) that ink in one by one; data-write = start delay.
function splitWrite(el, full) {
  const byWord = el.dataset.writeBy === 'word';
  const step = byWord ? WORD_STEP : LETTER_STEP;
  el.setAttribute('aria-label', full);
  el.textContent = '';
  (byWord ? full.split(/(\s+)/) : [...full]).forEach((part, i) => {
    if (/^\s+$/.test(part)) return el.append(part);
    const s = document.createElement('span');
    s.className = 'w';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = part;
    s.style.animationDelay = `${+el.dataset.write + i * step}s`;
    el.append(s);
  });
}
// Write an element again from the start (used when she scrolls back above it)
export function rewrite(el) {
  el.classList.remove('play');
  splitWrite(el, el.getAttribute('aria-label') || '');
}

// Scene 3A: one card per tour stop (name, fact, distance, step), shown while the camera orbits that star.
// Epsilon's stop also gets the reveal line in the second half of its orbit. Call before initUI().
export function buildTour(sgr, windows) {
  const ui = document.getElementById('ui');
  const n = sgr.stars.length;
  sgr.stars.forEach((s, i) => {
    const w = windows[i];
    const isEps = s.key === 'epsilon';
    const cardEnd = isEps ? w.arrive + (w.end - w.arrive) * 0.55 : w.end - 0.004;
    const card = document.createElement('div');
    card.className = 'tour-card beat';
    Object.assign(card.dataset, { scene: 's3a', from: w.arrive - 0.01, to: cardEnd });
    card.innerHTML = `
      <div class="tour-text">
        <h2 class="tour-name" data-key="stars.${i}.name" data-write="0.1" data-write-by="word"></h2>
        <p class="tour-fact" data-key="stars.${i}.fact"></p>
        <p class="meta">${s.ly} ${text('ui.lightYears')}</p>
      </div>
      <p class="tour-step meta">${i + 1} / ${n}</p>`;
    ui.append(card);
    if (isEps) {
      const reveal = document.createElement('p');
      reveal.className = 'line beat';
      Object.assign(reveal.dataset, { scene: 's3a', from: cardEnd, to: 1, key: 's3.epsilonLine', write: '0.1', writeBy: 'word' });
      ui.append(reveal);
    }
  });
}

export function initUI() {
  document.querySelectorAll('[data-key]').forEach((el) => {
    const t = text(el.dataset.key);
    el.textContent = t;
    if (t.includes('<u>')) el.innerHTML = el.innerHTML.replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g, '<u>$1</u>');  // allow <u>underline</u>; the rest stays plain text
    if (!t) el.hidden = true;  // slot left empty with no default
  });

  // Writing effect: letters (or words) appear one by one. data-write = start delay in seconds.
  document.querySelectorAll('[data-write]').forEach((el) => splitWrite(el, el.textContent));
  document.querySelectorAll('[data-src-key]').forEach((img) => {
    if (text(img.dataset.srcKey)) img.src = text(img.dataset.srcKey);
    img.alt = text(img.dataset.altKey);
  });

  beats = [...document.querySelectorAll('.beat')].filter((el) => !el.hidden).map((el) => ({
    el,
    scene: el.dataset.scene,
    from: +el.dataset.from,
    to: +el.dataset.to,
    last: -1,
  }));

  // Tap the text or picture of an APOD scene: whatever is still animating finishes quickly
  document.querySelectorAll('.apod-scene').forEach((sec) => sec.addEventListener('click', () => hurry(sec)));

  // Click the picture to turn it over
  document.querySelectorAll('.apod-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  });
}

// Called every frame with each scene's progress.
export function updateUI(progress) {
  for (const b of beats) {
    const p = progress[b.scene] ?? 0;
    const f = Math.min(FADE, (b.to - b.from) / 4);
    const o = smooth(b.from, b.from + f, p) * (1 - smooth(b.to - f, b.to, p));
    if (o > 0.25 && !b.el.classList.contains('play')) {  // starts its writing / morph animations once
      b.el.classList.add('play');
      b.el.dataset.playedAt = performance.now();
    }
    if (Math.abs(o - b.last) < 0.002) continue;
    b.last = o;
    b.el.style.opacity = o;
    b.el.style.transform = reduced ? '' : `translateY(${(1 - smooth(b.from, b.from + f, p)) * DRIFT}px)`;
    b.el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
    b.el.style.pointerEvents = o > 0.5 ? '' : 'none';
  }
}

// Scene 6: today's APOD if it's filled in; otherwise a locked card counting down to unlockAt,
// then "arriving any minute" once that time has passed.
export function initApodToday() {
  const C = window.CONTENT;
  const scene = document.getElementById('s6');
  if (C.apodToday?.image) {
    scene.classList.add('has-today');
    const img = scene.querySelector('.today-img');
    img.src = C.apodToday.image;
    img.alt = C.apodToday.title || '';
    return;
  }
  scene.classList.add('locked');
  const lockedEl = scene.querySelector('.locked-text');
  const cd = scene.querySelector('.countdown');
  const unlock = Date.parse(C.unlockAt);
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const s = Math.floor((unlock - Date.now()) / 1000);
    if (!(s > 0)) {
      lockedEl.textContent = text('ui.arriving');
      lockedEl.hidden = false;
      cd.hidden = true;
      clearInterval(id);
      return;
    }
    const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
    cd.textContent = `${d ? d + 'd ' : ''}${h}h ${pad(m)}m ${pad(s % 60)}s`;
  };
  const id = setInterval(tick, 1000);
  tick();
}

// A message card (native <dialog>: focus stays inside, Esc closes). onClose runs once when it closes.
export function openCard(title, body, onClose, photo = '') {
  const d = document.getElementById('card');
  const img = d.querySelector('.card-photo');
  img.hidden = !photo;
  img.onerror = () => { img.hidden = true; };  // photo not added yet: the story still shows
  if (photo) { img.src = photo; img.alt = title; }
  const h = d.querySelector('.card-title');
  h.textContent = title;
  h.hidden = !title;
  if (!title) d.setAttribute('aria-label', body); else d.removeAttribute('aria-label');
  d.querySelector('.card-body').textContent = body;
  d.addEventListener('close', onClose, { once: true });
  // Not modal: the card sits on the right and she can open another star straight away (the card updates)
  if (!d.open) d.show();
  else { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }  // replay the entrance for the new star
}

// Close the card with Esc, or by tapping empty space (tapping a star or planet opens that one instead)
addEventListener('keydown', (e) => { const d = document.getElementById('card'); if (e.key === 'Escape' && d?.open) d.close(); });
addEventListener('pointerdown', (e) => {
  const d = document.getElementById('card');
  if (d?.open && !e.target.closest('#card, .star-pick')) d.close();
});

// Speed up a scene's entrance: words not yet written start now in a quick cascade,
// the picture's morph and its caption finish within a moment.
function hurry(sec) {
  if (!sec.dataset.playedAt) return;
  const elapsed = (performance.now() - sec.dataset.playedAt) / 1000;
  let j = 0;
  sec.querySelectorAll('.w').forEach((w) => {
    if (parseFloat(w.style.animationDelay) > elapsed) {
      w.style.animationDelay = `${elapsed + j++ * 0.04}s`;
      w.style.animationDuration = '0.45s';
    }
  });
  const card = sec.querySelector('.apod-card');
  if (card && elapsed < 2) card.style.animationDuration = `${Math.max(0.35, elapsed - 0.1 + 0.35)}s`;
  const cap = sec.querySelector('.apod figcaption');
  if (cap && elapsed < 1.5) {
    cap.style.animationDelay = `${elapsed + 0.1}s`;
    cap.style.animationDuration = '0.5s';
  }
}

const countEl = () => document.getElementById('star-count');
let lastCount = -1;
export function setStarCount(n) {
  if (n === lastCount) return;
  lastCount = n;
  countEl().textContent = `${text('ui.starsCounter')}: ${n.toLocaleString('en-US')}`;
}
