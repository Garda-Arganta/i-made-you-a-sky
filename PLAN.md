# PLAN — "I Made You a Sky"

A scroll-driven, interactive birthday website made of stars. **The whole universe is built in code**: no AI video and no AI images. Every star, glow, nebula and camera move is generated live in the browser.

- **Status:** built and reviewed (23 November – 1 December). What's left: my text, the photos, testing, deploying, and the birthday APOD on the day (§11–§14).
- **Send:** 00:00 WIB, Wednesday 2 December 2026.
- **Run it locally:** `npm run dev` in this folder, then open http://localhost:8000. The dev server (`serve.py`) tells the browser never to cache, so every reload shows the newest files. To jump straight to a moment for review: `http://localhost:8000/?scene=s3a&p=0.5` (scene id from §4, `p` = how far through it, 0–1; the code lock still comes first).

---

## 1. Summary

- **For:** my favourite person, someone I hope becomes my partner. Her name: **Salma**.
- **Occasion:** her 22nd birthday. Born 2 December 2004, a **Sagittarius**.
- **Feeling she should leave with:** loved.
- **Tone:** warm and sincere, no pressure, no confession she has to answer.
- **Core idea:** "I made you a sky." It starts in darkness with one star (secretly hers), fills with the real night sky, flies to Sagittarius and around each of its stars, then to the heart of the galaxy, where "Salma… Happy Birthday" is written, and ends with a wish and a flower made of stars: the Rosette Nebula.
- **Colour:** the sky is mostly black with real star colours. Everything she reads or touches (text, boxes, lines, buttons) is **white**, with a soft white shine.
- **Screen:** made for a computer browser (16:9). Still works on a phone.

---

## 2. Why everything in code

- **The real sky:** stars come from a real star catalogue, at their true positions, brightness, colours and distances.
- **Real 3D:** the 8 Teapot stars sit at their **real distances** from Earth (78 to 350 light-years). When the camera flies around them, the Teapot shape breaks apart into depth, then snaps back together at Earth's point of view.
- **In sync with her scroll:** every star, light and camera move follows the scroll, forwards and backwards.
- **Light and fast:** the site is about 0.4 MB plus about 1.5 MB of libraries from a CDN (song and photos not counted).
- **Sharp on any screen:** drawn live at the screen's own resolution.
- **Easy to change:** a brighter star or a slower tour is a number at the top of a file.

**Trade-off:** star surfaces, nebulae and the galaxy core look beautiful but slightly stylised, closer to a high-end space game than a NASA photo.

---

## 3. Decisions made

- **A code lock comes first:** 6 boxes, code **021204**. Only then "Hello!" appears.
- Opens with **"Hello!"** on pure black. **"Happy Birthday" is saved for near the end.**
- **Two APOD pictures** (real NASA images): her birth date (Mimas, 2004) near the start, her birthday (2026) near the end.
- **Opening: from darkness to a full sky.** One unnamed star (Epsilon) shines alone, then the real sky appears, brightest stars first.
- **Tour first, interaction after.** The camera tours the 8 Teapot stars; only after the tour can she click them.
- **The Epsilon reveal:** "Remember the first star you saw? It was this one. It's yours."
- **One continuous journey:** after the flight to the galaxy's heart there is no jump back to a new background. "Happy Birthday", the letter, the wish and the Rosette all happen from the galaxy's core.
- **A guide is always there:** one line in the bottom-right corner tells her what she can do right now.
- **Music:** "Saturn" by Sleeping At Last, from 2:05, starting the moment she taps Open. Sound switch in the bottom-left corner.
- **Send at midnight.** The birthday APOD is filled in after it's published around 12:00 WIB; until then Scene 6 shows a countdown.
- **Interface in white:** white text, white frosted-glass boxes, white lines and glows. The 3D sky keeps its own colours.
- **Continue rule in Scene 3C:** free (she can scroll on any time). Can be changed in `content.js`.
- **Extras on:** the 22 year-stars and the "Send a star back" WhatsApp button (now at the very end, after the Rosette).
- **Removed on purpose:** the "Jump to today's sky" button for return visits, the full-screen flash into the light, the black backdrop behind "Happy Birthday", the line under "Hello!", the separate hints in the bottom-left (the guide replaces them), and the woman's side-face drawing at the end.
- **Personal text:** written by me, all in `js/content.js`.
- **No backend, no framework, no build step.**

---

## 4. Story flow

Scroll lengths in vh (100vh = one screen). Total **2,565vh**, about 26 screens. Scene ids in brackets (used by `?scene=`). The lengths live in `SCENES` in `js/scroll.js`.

### Before everything: the code lock (`js/gate.js`)
- A black screen: **"Enter the code"**, **6 glass boxes**, and "Six numbers. You know them."
- Typing moves to the next box by itself; Backspace goes back; pasting the code fills all six.
- Right code (**021204**, `extras.passcode` in `content.js`): the lock fades away and "Hello!" starts writing only then. Wrong code: the boxes shake and clear.
- Asked on **every visit and every reload**, before anything else shows. The code is visible in the page source: fine for a gift, not real security. Empty `passcode` = no lock.

### Scene 0: "Hello!" [s0, 60vh]
- **Pure black** screen, a few barely visible stars breathing.
- After 2 seconds of darkness, **"Hello!" writes itself letter by letter** (each letter inks in from a soft blur), in the centre of the screen.
- **"Open":** a single glowing dot with a label, pinned near the bottom, appears after the writing (it reads "The sky is loading" until the 3D is ready). It **starts the music** and unlocks scrolling.
- "Hello!" stays on the page and **scrolls away** as she scrolls; it's shorter than a screen, so Mimas is already arriving while Hello slides off.

### Scene 1: The day you arrived [s1, 120vh]
- The birth-date APOD, **"Mimas, Rings, and Shadows"** (2 December 2004), credit Cassini Imaging Team, SSI, JPL, ESA, NASA. Already downloaded.
- The picture **morphs in from the left** (a wipe from a bright blur); the text beside it **writes in word by word**; the title and credits follow.
- **Tap the picture** to turn it over and read the caption.
- **Tap the text or the picture** while it's still animating: everything finishes quickly instead of making her wait.

### Scene 2: From darkness to a full sky
**Part A: one star [s2a, 80vh]**
- Black. Then **one blue-white star** fades in: Epsilon, at its real position, with a soft glow and fine light rays. "It started with one star." writes in.

**Part B: the sky fills [s2b, 130vh]**
- The real sky appears **brightest first**, down to the naked-eye limit: **8,920 stars**. A counter rises: "Stars: 1 … 8,920".
- The Milky Way appears as a **fine speckle of countless faint stars**, patchy, with dark dust lanes, the Lagoon and Trifid nebulae, and about 30,000 faint background stars. Kept dim so **black dominates**; no soft white haze.
- The background stays almost black (`#010206`).
- Stars appear at **medium size** while the sky fills, then **shrink to small** once it's full (fully reversible).
- "Then the whole sky followed." writes in.

**Part C: the journey [s2c, 160vh]**
- The camera starts a few parsecs behind Earth and flies a curved path to **Earth's exact point of view**, where the 8 stars line up into the Teapot.

### Scene 3: Sagittarius
**Part A: the tour [s3a, 645vh]. Watch only.**
- The camera flies to each star in turn and arcs around it, like a **third-person camera**: far enough back to see other stars coming. Epsilon gets a three-quarter circle and the longest stop.
- The star sits **a little right of centre**. On the left, a **white glass box** shows its name (writing in), a short fact and its distance ("120 light-years from Earth"). The box **hugs its text**: short text, narrow box; long text wraps at about 32em and the box grows taller. A **thin white line** joins the box to the star. "6 / 8" in the corner.
- While travelling, the Teapot **falls apart** into depth.
- Ends with the **Epsilon reveal** line.

**Part B: the zoom-out [s3b, 120vh]**
- The camera returns to Earth's view; the stars slide back into the Teapot.
- **Each star's name appears first** (names only, not clickable yet), so she sees which stars make the shape. Then the **white Teapot lines** draw in one by one. "Eight stars. One sky. All of it for you." writes in.

**Part C: she chooses [s3c, 150vh]**
- Like dark glass over the sky: **every other star and the Milky Way dim**, so the 8 stars stand out.
- The Teapot moves to the **left half** of the screen; **every star keeps its name**.
- **Click a star:** the message card opens on the **right** (white glass), a chime plays, the view leans slightly toward the star, and the star keeps a white ring. Clicking **another star** updates the card directly, no Close needed. Esc or a tap on empty space closes it.
- "Stars opened: 0 / 8". **Hidden star:** a faint ninth star beyond the spout (toward Antares), with its own message, not counted.

### Scene 4: Our memories [s4, 170vh]
- The Teapot lines undraw and the **Milky Way fades almost away**, so the planets sit on **clear black**. 3–5 **small blue planets** grow into view (banded clouds, glowing atmosphere, slow spin), and the camera floats past them one at a time.
- **Click a planet:** the right-side glass card opens with the photo, title and story.

### Scene 5: The heart of the galaxy [s5, 300vh]
- The camera turns toward the galactic centre and makes the **26,000 light-year jump**: stars stretch into white streaks.
- It **arcs around the golden core** (a bulge of stars, swirling dust lanes, blue clusters at the edges). **Sagittarius A\*** appears: a dark point with a ring of bent light, with its name. **Click it** for one short line.
- "Everything in the galaxy circles back to its heart…" writes in (text has a dark halo so it stays readable over the bright core).
- The camera dives in a little, **without** flying into a full-screen light.

### Scene 6: The sky today + Happy Birthday [s6, 180vh]
- **Same background as Scene 5:** the camera eases back from the core and slowly circles it.
- **Today's sky:** until the birthday APOD is filled in, white shiny text "Today's sky is still on its way. It unlocks at 12:00." with a live countdown (no box). After 12:00 while still empty: "Today's sky is arriving any minute." Once filled in: the 2026 APOD morphs in; tap it to flip between 2026 and 2004.
- **Then, in the centre:** **"Salma…"** writes itself letter by letter (about 2 seconds), like "Hello!". **After more scrolling**, **"Happy Birthday"** writes in large under it, then **"Congratulations on turning 22."** Both have a strong white shine. Scrolling back above it resets it, so it writes again.

### Scene 7: The letter and the wish [s7, 130vh]
- Still at the galaxy's heart. **The letter** appears first, then the **"Make a wish"** button under it (thin white outline, white glow).
- **Make a wish:** three soft chimes, then **5 seconds of bright shooting stars** (90 meteors) while **22 stars** light up one by one in an arc (one per year).
- **Then** a line of text appears where the button was: "Your wish is out among the stars now." The guide says "Keep scrolling. There's one more thing."

### Scene 8: The Rosette Nebula [s8, 220vh]
- Scrolling on: the letter and the wish step aside, the galaxy's heart dims, and the **Rosette Nebula blooms** in front of us and **grows as she scrolls**: red petals of glowing gas, a dark hollow heart with dust globules, violet haze and young blue stars inside (drawn in code, `js/world/rosette.js`).
- A line about it writes in at the lower left [slot `s8.text`].
- **At the very end:** my last words [slot `s8.message`] and, under them, the **"Send a star back"** button, which opens WhatsApp with a ready message.

### Everywhere
- **The guide (bottom-right):** one line that changes with where she is: "Type the six numbers…", "Tap Open…", "Scroll to visit each star.", "Tap any star to read its message…", "Tap a planet to open a memory.", "Read, then tap Make a wish.", "Tap Send a star back to tell me." While a card is open: "Tap another one, or tap empty space to close." All lines are in `guide` in `content.js`. The counters that sit on the right ("Stars", "6 / 8", "Stars opened") are one line above it.
- **Sound switch (bottom-left):** a small glass pill with three moving bars while the music plays, and "Sound on" / "Sound off". Appears after Open.
- **Progress rail** on the right: a thin white line fills as she goes, with a small dot per stage (9 dots) that lights up as she reaches it.
- **Cursor:** the view leans gently toward the cursor (mouse only).
- **Click empty space:** a white sparkle burst with a soft flash and a quiet chime.
- **The sky's sound:** a quiet, smooth wind under the song while the sky moves (louder and higher the faster she scrolls, silent when she stops).

---

## 5. Visual design

### Colours
- **Background:** pure black `#000` at the lock, "Hello!" and the first star, then only just off black (`#010206`) once the sky fills.
- **Text:** white `#FFFFFF`. Small text (credits, counters, guide) is also white.
- **Glass boxes and buttons:** white frosted glass, `rgba(255,255,255,0.07)` with blur and a thin white edge `rgba(255,255,255,0.24)`.
- **Lines, rings, dots, glows:** white.
- **The 3D sky:** real star colours (blue-white to orange), a dim grey-white Milky Way speckle, warm gold only in orange stars and the galaxy core, red and pink for the Rosette.

### Type
- **Display and story lines:** Cormorant Garamond, italic (light 300 for "Hello!", "Salma…" and "Happy Birthday").
- **Small interface text:** Manrope.
- Story lines sit in a narrow column at the lower left, so the centre of the sky stays clear.

### Text effects
- **Writing:** "Hello!", "Salma…" and "Happy Birthday" write letter by letter; story lines and tour names write word by word.
- **Shine:** a soft white glow that slowly breathes on all story text, with a faint dark halo underneath for readability over bright sky. "Salma…" and "Happy Birthday" have a stronger shine.

### Look of the 3D scene
- **Bloom** on bright things, **ACES tone mapping**, **subtle grain and vignette**.
- The bloom leans on its finer blur levels (`bloomLevels` in `js/world/renderer.js`): the coarsest ones are only a few pixels across and, weighted heavily, draw soft squares around bright stars. Wide glows come from the stars' own shaders instead, which fade to exactly zero at their edge.
- **Stars:** small and crisp with real colours; brightest ones bloom. Gentle twinkle on distant stars.
- **Close-up stars:** soft, smooth glow (no visible steps or edges) and gentle surface texture.

### Motion
- Slow, smooth and continuous. The camera eases in and out of every stop, and every turn is planned so the view never whips round.
- Respects the reduced-motion setting (no twinkle, no cursor lean, quick fades).
- **Scroll feel (test_2):** as smooth as https://www.leborrel.nl/. One trackpad swipe plays like a short animation that glides to a stop, never a rigid jump. Scrolling back reverses everything fully. Built as two layers: Lenis smooths the page scroll, and the story follows a second, softer "story position" that glides after it (`GLIDE` in `js/scroll.js`).
- **Reload:** reloading the page always starts again from the code lock, then "Hello!".

---

## 6. How each part is built

### The code lock (`js/gate.js`)
- A plain script loaded in `<head>` (before the 3D code), so the lock is the very first thing on screen. It marks the page as locked, which pauses "Hello!"'s writing until the right code is typed.

### The real night sky (`js/world/sky.js`, `data/stars.bin`)
- **Data:** the HYG star catalogue (CC BY-SA 4.0, credited at the end of the page), trimmed to the **8,920 stars** brighter than magnitude 6.5: position, absolute magnitude, colour index, and which are the Teapot stars. 187 KB.
- **Drawing:** one point cloud with a custom shader. Brightness is computed from the camera's position, so flying gives real parallax. Colour from temperature.
- **Controls:** a magnitude limit (sky filling), size scale (medium → small), "dim all but the 8" (Scene 3C).

### The Milky Way (`js/world/milkyway.js`)
- A sky-sphere shader along the real galactic plane (band, patchy clouds, dust lanes, Lagoon and Trifid). The band is a fine **speckle** (`MW.grain`), not a soft haze, and kept dim (`MW.glow`) so black dominates. 40,000 sparkle particles along the plane, and 30,000 faint background stars all over the sky.
- Fades almost away in Scene 4 (`milkyWayOut` in `main.js`) and stays dim through the end.
- Note: shaders square numbers with `sq(x)`, never `pow(x, 2.0)`, which breaks on negative numbers on many graphics cards and caused flickering black boxes.

### The 8 Teapot stars (`js/world/sagittarius.js`, `js/world/starShader.js`, `data/sagittarius.json`)
- Real distances: Kaus Borealis 78 ly, Ascella 88, Alnasl 97, Tau 120, Epsilon 143, Nunki 230, Phi 240, Kaus Media 350.
- Far away: points of light. Close up: spheres with granulation, limb darkening and a soft round corona.
- **Ascella:** two white stars orbiting each other. **Epsilon:** flattened, brighter and bluer at the poles, a glowing gas disk, a small companion.
- `sagittarius.json`: per-star colour, size, orbit distance, orbit angle, distance in light-years (`ly`, shown on the tour card) and share of the tour.

### The camera (`js/world/camera.js`)
- Scroll-driven paths for every scene. Tour orbits about 12–20 star radii out; the toured star sits 9° right of centre; in Scene 3C the Teapot sits 8° left of centre.
- Turns between targets are planned once per turn and done by angle, so leaving a star never whips the view round.
- Scenes 6–8 stay at the galaxy core, easing back to about 1,100 parsecs and slowly circling it.

### Clicking and star names (`js/world/picking.js`)
- A real 44px button over each star's screen position (easy to hit, keyboard reachable), projected from 3D every frame; bigger ones for planets.
- The same buttons show the star names during the zoom-out ("naming": visible, not clickable) before they become clickable in 3C.

### Memory planets (`js/world/memories.js`)
- Blue banded planets lit from our side (so we see their day side), with a glowing atmosphere. They grow in only in Scene 4.

### The galaxy core (`js/world/core.js`)
- The streak jump, 22,000 golden particles with spiral arms and dust lanes, a soft round central glow, and Sagittarius A\* (dark centre and a ring of bent light). Dims behind the Rosette in Scene 8.

### The Rosette Nebula (`js/world/rosette.js`)
- A screen-sized shader layer: six soft petals of red gas, filaments, a hollow heart with dark globules, violet haze and a cluster of young blue stars. It fades in and grows with Scene 8's scroll (`rosetteIn`, `rosetteGrow`, `rosetteSize` in `main.js`).

### Effects (`js/world/effects.js`)
- The click sparkle (white dots and a flash) and the wish's meteor shower (5 seconds, 90 meteors with glowing heads).

### "Salma…" and "Happy Birthday"
- Real text in the page (not particles), written letter by letter like "Hello!", with a strong white shine.

### Sound (`js/audio.js`)
- **Music:** `assets/audio/song.mp3` ("Saturn", Sleeping At Last). Starts at **2:05** (`START_AT`) when she taps Open, fades in over 6 seconds (`FADE_IN_MS`), volume `VOLUME` 0.85, and loops back to 2:05.
- **Sound switch:** fades the song out or back in (about 1 second) and also silences the chimes and the wind.
- **Chimes:** synthesised in code (Web Audio). A different note for each star; three notes on the wish; a quiet random note on each click.
- **Wind (`motionSound`):** deep, smooth noise through a softly swaying resonant filter (no hiss, no clicks), following the scroll speed. Quiet under the song (`MOTION.volume` 0.18).

---

## 7. Architecture

### Tech stack
- **HTML, CSS, JavaScript:** ES modules, no framework, no build step.
- **Three.js 0.170:** the whole 3D universe, shaders, bloom, lines.
- **Lenis 1.1.13:** smooth scrolling. **GSAP 3.12.5:** its ticker drives Lenis. (ScrollTrigger was dropped: the smoothed "story position" drives every scene directly, which makes the glide and the full reverse dependable.)
- **Web Audio:** chimes and wind. **Google Fonts:** Cormorant Garamond, Manrope.
- Libraries load from jsDelivr with fixed versions through an import map.

### Project folder
```
3d website of universe/
├── PLAN.md
├── package.json              ← `npm run dev` runs serve.py
├── serve.py                  ← local server that never lets the browser cache (Python, no install)
├── index.html                ← page, code lock, scene text, cards, controls, link-preview tags
├── css/
│   └── style.css             ← colours, type, glass, text effects, layout
├── js/
│   ├── content.js            ← ALL text she reads, guide lines, memories, APOD fields, options, the code
│   ├── gate.js               ← the 6-box code lock
│   ├── main.js               ← start-up, wires everything, per-scene choreography, the guide (tunables at the top)
│   ├── scroll.js             ← scene lengths, Lenis, the gliding story position, progress per scene
│   ├── ui.js                 ← text writing, reveals, tour cards, APOD scenes, countdown, message card
│   ├── audio.js              ← music, sound switch, chimes, wind
│   ├── state.js              ← which stars she opened (saved in her browser)
│   └── world/
│       ├── renderer.js       ← renderer, bloom, tone mapping, grain, vignette
│       ├── sky.js            ← catalogue stars
│       ├── milkyway.js       ← galactic band, nebulae, background stars
│       ├── starShader.js     ← close-up star surface and corona
│       ├── sagittarius.js    ← Epsilon's glow, the 8 close-up stars, Teapot lines
│       ├── camera.js         ← all camera paths
│       ├── memories.js       ← memory planets
│       ├── core.js           ← streak jump, galaxy core, Sagittarius A*
│       ├── rosette.js        ← the Rosette Nebula
│       ├── effects.js        ← click sparkle, meteor shower
│       └── picking.js        ← click areas and names over stars, planets, Sagittarius A*
├── data/
│   ├── stars.bin             ← 8,920 catalogue stars
│   └── sagittarius.json      ← the 8 stars: tour settings, colours, sizes, distances, lines
└── assets/
    ├── images/
    │   ├── apod/             ← 2004-12-02.jpg (done); 2026-12-02.jpg on the day
    │   ├── memories/         ← memory-1.jpg … memory-5.jpg
    │   └── og/               ← preview.jpg (link preview, done)
    └── audio/                ← song.mp3 (done)
```

### Screen layers (bottom to top)
1. **WebGL canvas:** the 3D universe (including the Rosette).
2. **Effects canvas:** meteors.
3. **Interface:** story text, tour cards and their line, star/planet click areas and names, counters, the birthday words, the letter and wish, the last words and "Send a star back".
4. **Message card:** right-side white glass, not blocking the page.
5. **Fixed controls:** progress rail, sound switch (bottom-left), guide (bottom-right).
6. **Code lock:** above everything until the right code is typed.

### How scroll drives everything
- The page is a stack of tall sections, one per scene (§4).
- Lenis smooths the scroll; a second "story position" glides after it; each scene's progress (0–1) is computed from that.
- One render loop reads the progresses every frame and sets the camera, stars, Milky Way, lines, text, cards, guide, wind and effects.
- **Scroll locks:** until "Open"; while a message card is open; Scene 3C if the continue rule asks for it.

### Content file (current shape)
```js
window.CONTENT = {
  name: "Salma",
  s0: { line: "" },                              // optional line under "Hello!" (empty = none)
  s1: { text: "", caption: "" },
  s2: { text1: "", text2: "", text3: "" },
  stars: [ /* tour order: { id, name, fact, message } */ ],
  s3: { epsilonLine: "Remember the first star you saw? It was this one. It's yours.", zoomLine: "" },
  hiddenStar: { message: "" },
  memories: [ { title: "", story: "", photo: "assets/images/memories/memory-1.jpg" }, /* 3–5 */ ],
  s5: { text: "", sgrLine: "" },
  apodBirth: { image: "assets/images/apod/2004-12-02.jpg", title: "Mimas, Rings, and Shadows", credit: "…", date: "2004-12-02" },
  apodToday: { image: "", title: "", credit: "", caption: "" },   // fill after ~12:00 WIB, 2 Dec
  unlockAt: "2026-12-02T12:00:00+07:00",
  s6: { lockedText: "", text: "", birthdayLine: "" },
  s7: { letter: "", signature: "", afterWish: "" },
  s8: { text: "", message: "" },                 // the Rosette line; my last words above "Send a star back"
  extras: { show22Stars: true, whatsappNumber: "", whatsappMessage: "", continueRule: "free", passcode: "021204" },
  guide: { gate: "…", hello: "…", start: "…", s1: "…", /* … */ s8: "…" },   // the bottom-right guide
  ui: { /* small interface words: buttons, counters, the lock's title and hint, credits */ }
};
// CONTENT_DEFAULTS (bottom of the file): the soft lines shown while a slot is empty.
```
- Empty slots show a soft default line. **Star messages, memories, the letter and the last words show obvious placeholders** ("(Write … in content.js…)") so none can slip through to her.
- A tour fact left empty (`fact: ""`) shows the drafted fact from `CONTENT_DEFAULTS`.

### Birthday APOD logic
- `apodToday.image` filled in → the 2026 picture, with the then/now flip.
- Empty and before `unlockAt` → the countdown text. Empty and after → "arriving any minute".

### Performance and quality
- **Size:** site ~0.4 MB + ~1.5 MB of libraries + the song (~7 MB).
- **Quality levels:** the site measures its frame rate; below 40 fps it steps down: sharpness (pixel ratio 2 → 1.5 → 1 → 0.75), then particle counts, and finally bloom. Never steps back up. Phones start one step down.
- **Fallback without WebGL:** a slowly drifting starry background; all text and cards work, with click areas at fixed Teapot positions.

### Hosting
- A free static host: **Netlify** (drag the folder in), Vercel, Cloudflare Pages or GitHub Pages. `serve.py` is only for local testing.
- After deploying, change `og:image` in `index.html` to the full address (WhatsApp ignores relative paths).
- On 2 December after noon, only `content.js` and the new APOD image need re-uploading.
- The song is copyrighted: keep the link private (sent only to her), don't publish it widely.

---

## 8. Interactions

- **Code lock:** six numbers, then the site opens.
- **Open:** starts the music, unlocks scrolling.
- **Scroll:** drives the whole journey, forwards and backwards; the wind follows its speed.
- **Move the cursor:** the view leans gently toward it.
- **Click empty space:** white sparkle burst and a soft chime.
- **Tap the Mimas text or picture:** speeds up its entrance; **tap the picture:** turns it over.
- **Click a star (3C):** message card on the right, chime, ring; click another star to switch.
- **Find the hidden star (3C):** secret message.
- **Click a memory planet (4):** photo and story.
- **Click Sagittarius A\* (5):** one short line.
- **Click the birthday APOD (6):** then/now flip.
- **Make a wish (7):** 5 seconds of shooting stars and the 22 stars, then the after-wish line.
- **Send a star back (8, the very end):** opens WhatsApp with a ready message.
- **Esc / tap empty space:** closes a card. **Sound switch (bottom-left):** always available after Open.

---

## 9. Sagittarius data (the 8 Teapot stars)

Approximate J2000 positions (the site uses the HYG catalogue's exact values).

1. **Epsilon Sagittarii / Kaus Australis: her star.** RA 276.04°, Dec −34.38°, magnitude 1.85, blue-white, ~143 ly.
   The brightest star in Sagittarius. Its name means "southern part of the bow". Labelled epsilon, not alpha, yet the brightest. A blue-white giant about 3.5 times the Sun's mass, spinning so fast it's flattened. A small companion star stays close, inside its disk. The Sun passes it around 25–26 December.
   *Message theme: the most important message.*
2. **Nunki (Sigma).** RA 283.82°, Dec −26.30°, magnitude 2.0, hot blue-white, ~230 ly.
   Second brightest. One of the oldest star names still in use. Top of the handle.
   *Theme: something that has always been true about her.*
3. **Ascella (Zeta).** RA 285.65°, Dec −29.88°, magnitude 2.6, white, ~88 ly.
   Two stars orbiting each other. Bottom of the handle.
   *Theme: something I love about being around her.*
4. **Kaus Media (Delta).** RA 275.25°, Dec −29.83°, magnitude 2.7, orange giant, ~350 ly.
   "Middle of the bow". The farthest of the eight.
   *Theme: something I admire from a distance.*
5. **Kaus Borealis (Lambda).** RA 276.99°, Dec −25.42°, magnitude 2.8, orange giant, ~78 ly.
   "Northern part of the bow". The closest of the eight. Tip of the lid.
   *Theme: something small and close I notice about her.*
6. **Alnasl (Gamma).** RA 271.45°, Dec −30.42°, magnitude 3.0, orange giant, ~97 ly.
   "The point", the arrow's tip, aiming toward Antares, the heart of the Scorpion. Tip of the spout.
   *Theme: her ambition and goals.*
7. **Phi Sagittarii.** RA 281.41°, Dec −26.99°, magnitude 3.2, blue-white giant, ~240 ly.
   Where the handle joins the body.
   *Theme: something gentle or quiet about her.*
8. **Tau Sagittarii.** RA 286.74°, Dec −27.67°, magnitude 3.3, orange giant, ~120 ly.
   Outer corner of the handle.
   *Theme: her warmth toward other people.*

**Tour order:** Alnasl → Kaus Media → Kaus Borealis → Phi → Nunki → Tau → Ascella → Epsilon.

**Teapot lines (drawn at the zoom-out, in order):** Alnasl–Kaus Media, Kaus Media–Kaus Borealis, Kaus Borealis–Phi, Phi–Nunki, Nunki–Tau, Tau–Ascella, Ascella–Epsilon, Epsilon–Alnasl, then Kaus Media–Phi, Phi–Ascella, Kaus Media–Epsilon.

**Useful lines:**
- "Even your constellation is aiming at a heart." The arrow points to Antares.
- "On your birthday, your stars hide behind the Sun."
- "Sagittarius A\*: about 26,000 light-years away, four million times the mass of the Sun. Every star in our galaxy circles it."
- "The Rosette Nebula: a flower of glowing gas, 130 light-years wide, blooming 5,000 light-years away." (the default `s8.text`)

---

## 10. Build stages (all done)

1. ✅ **Skeleton:** page, scroll, "Hello!", Mimas APOD, content file, colours and type.
2. ✅ **The sky:** catalogue stars, Milky Way, one-star opening, sky filling, flight to the overview.
3. ✅ **The tour:** star shaders, 8 close-ups (Epsilon and Ascella specials), orbits, cards, Epsilon reveal, zoom-out.
4. ✅ **Interaction:** clickable stars, message card, chime, rings, counter, hidden star, continue rule.
5. ✅ **Memories and core:** planets, the streak jump, galaxy core, Sagittarius A\*.
6. ✅ **Ending:** today's APOD with countdown, "Happy Birthday", letter, wish, meteors, 22 stars.
7. ✅ **Polish:** quality levels, fallback, link preview, size check.

**Changes from review (23–24 Nov):** black Hello with letter-by-letter writing; white shiny text; Mimas morph and tap-to-hurry; smooth gliding scroll (test_2); restart on reload; progress rail; smaller stars that shrink after the sky fills; more background stars; third-person tour with glass card and connector line; white Teapot lines, dimmed sky and right-side card while choosing; white glass everywhere; one continuous background through the ending; "Salma…" then "Happy Birthday"; 5-second wish; cursor lean; click sparkle with chime; fixes for flickering black boxes, star squares, camera whips and the planets' dark side; fewer particles for laptops.

**Changes from review (24 Nov – 1 Dec):** round glows instead of soft squares (bloom levels); star names before the Teapot lines; a speckled, black-dominated Milky Way and a near-black night; clear black behind the memories; tour boxes that hug their text; the 6-box code lock; the bottom-right guide; the wind sound; the song from 2:05 with a fading sound switch in the bottom-left; Scene 8 with the Rosette Nebula, and "Send a star back" moved to the very end; a no-cache dev server. (A side-face drawing at the end was tried and removed.)

---

## 11. What I need to provide

- [x] `assets/images/apod/2004-12-02.jpg` (downloaded)
- [x] `assets/images/og/preview.jpg` (made)
- [x] `assets/audio/song.mp3`: "Saturn", Sleeping At Last
- [ ] `assets/images/memories/memory-1.jpg` … (3–5 photos)
- [ ] All text in `content.js` (§12)
- [ ] My WhatsApp number in `extras.whatsappNumber` (optional; without it she picks the chat)
- [ ] On 2 December after ~12:00 WIB: `assets/images/apod/2026-12-02.jpg` from https://apod.nasa.gov/apod/astropix.html, plus its title, credit and caption in `apodToday`

---

## 12. Text to write (slots in `content.js`)

Slots marked *default* already show a line I can keep or replace.

- [x] `name`: "Salma" (also makes "Salma…" above "Happy Birthday")
- [x] `extras.passcode`: "021204"
- [ ] `s1.text`, `s1.caption`: Mimas text and caption *(default)*
- [ ] `s2.text1`, `s2.text2` *(default)*, `s2.text3` (optional)
- [ ] `stars[0–7].fact`: tour facts *(Claude's drafts)*
- [ ] `stars[0–7].message`: 8 messages, one per star (themes in §9) — **placeholders until written**
- [ ] `s3.zoomLine` *(default)*, `s3.epsilonLine` *(set)*
- [ ] `hiddenStar.message` *(default)*
- [ ] `memories[0–4]`: title, story, photo — **placeholders until written**
- [ ] `s5.text`, `s5.sgrLine` *(default)*
- [ ] `s6.lockedText`, `s6.text`, `s6.birthdayLine` *(default: "Congratulations on turning 22.")*
- [ ] `s7.letter` — **placeholder until written**; `s7.signature`
- [ ] `s7.afterWish` *(default: "Your wish is out among the stars now.")*
- [ ] `s8.text` *(default: the Rosette line)*
- [ ] `s8.message`: my last words above "Send a star back" — **placeholder until written**
- [ ] `guide`: the bottom-right guide lines *(set; change freely)*
- [ ] `extras.whatsappMessage` *(default: "I made my wish.")*

---

## 13. Open decisions

- **Signature:** my name, or a little mysterious?
- **Host:** Netlify, Vercel, Cloudflare Pages or GitHub Pages.
- **Continue rule:** keep "free", or ask her to open all 8 stars (`"all"`) or a few (`3`)?

---

## 14. Timeline (today is 1 December; sending tonight at midnight)

- **23 Nov – 1 Dec:** ✅ built, plus review changes.
- **1 Dec:** write all the text in `content.js` and add the photos; test in Chrome, Safari and Edge, then a phone; deploy; set the full `og:image` address; check the link and its WhatsApp preview.
- **2 Dec, 00:00 WIB:** send the link and the code (or a hint to it).
- **2 Dec, after ~12:00 WIB:** add the birthday APOD, upload, check Scene 6.

---

## 15. Testing checklist

- [ ] The code lock is the very first thing on screen, on every load; 021204 opens it, a wrong code shakes and clears
- [ ] "Hello!" writes only after the lock opens; "Open" starts the song at 2:05 with a slow fade-in, in Chrome, Safari and Edge
- [ ] The sound switch (bottom-left) fades the song out and in, and also silences chimes and wind
- [ ] The wind is quiet under the song, follows scroll speed, and makes no crackle
- [ ] The guide (bottom-right) always shows a fitting line, and never overlaps the counters
- [ ] **test_2:** one trackpad swipe glides like an animation (compare with https://www.leborrel.nl/), and scrolling back reverses every scene fully
- [ ] Reloading the tab starts again from the lock
- [ ] Mimas arrives as Hello slides away; tapping Mimas speeds it up
- [ ] The opening starts with exactly one star, the sky fills brightest-first, then stars shrink to small; the Milky Way looks speckled and dark, not hazy white
- [ ] The flight ends on the Teapot overview
- [ ] The tour visits all 8 stars in order: glass card on the left (hugging its text), line to the star, star right of centre, no sudden camera turns
- [ ] The Teapot breaks apart during the tour and snaps back at the zoom-out; the names appear before the lines
- [ ] While choosing: the sky dims, the Teapot is on the left with names, the card on the right switches when clicking another star
- [ ] Every star, the hidden star, memory planets and Sagittarius A\* are easy to click; counter, rings and chime work
- [ ] The memories sit on clear black
- [ ] No flickering black boxes and no visible squares around stars anywhere
- [ ] Scenes 5–8 keep one continuous background, with no full-screen flash
- [ ] Countdown before 12:00, real APOD after it's filled in
- [ ] "Salma…" writes first; more scrolling brings "Happy Birthday" and the congratulation; scrolling back makes it write again
- [ ] Letter, then "Make a wish" → 5 seconds of shooting stars and 22 stars → after-wish line
- [ ] Scrolling on: the Rosette blooms and grows; the last words and "Send a star back" appear at the very end and open WhatsApp
- [ ] Cursor lean and click sparkle with chime work
- [ ] The progress rail fills and its 9 dots light up stage by stage
- [ ] Runs smoothly on an ordinary laptop (quality levels kick in if needed)
- [ ] The fallback works with WebGL turned off
- [ ] No placeholders left: search `content.js` for "(Write"

---

## 16. Prompts for AI coding sessions

### Start a new session

```
This folder is a finished, scroll-driven 3D birthday website. PLAN.md describes exactly how it works now: read it fully before changing anything, and treat it as the source of truth. Run it with `npm run dev` and open http://localhost:8000 (the code is in js/content.js; use ?scene=<id>&p=<0–1> to jump to a moment). All text she reads lives in js/content.js; tunable numbers sit at the top of each file. Keep the white interface, the continuous background from Scene 5 to the end, and the smooth, fully reversible scroll (test_2). After any change, update PLAN.md so it stays accurate.
```

### Change something

```
In [scene], I see [what happens] and I want [what should happen]. Check PLAN.md for how it works now, make the change, test it in the browser, and tell me what you changed. Don't change other scenes. Update PLAN.md if the behaviour changed.
```

### Final check (before sending)

```
Go through the testing checklist in PLAN.md §15 one item at a time, test each in the browser, and report pass or fail for every item. Fix every fail, then tell me exactly which files to upload to the host, and how to update content.js and the birthday APOD on 2 December after 12:00 WIB.
```
