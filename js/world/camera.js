// Camera paths driven by scroll.
// Scene 2: start a few parsecs behind Earth looking at Epsilon, fly a curve to Earth's exact viewpoint.
// Scene 3A: fly to each Teapot star, arc around it, move on. 3B: pull back to Earth's view.
import * as THREE from 'three';
import { FRAME } from './core.js';

// ── Tunables ─────────────────────────────────────────────
export const CAM = {
  startBack: 7,        // parsecs behind Earth at the opening
  curveSide: 3.0,      // how far the flight swings sideways (parsecs)
  curveUp: 1.2,
  openingFov: 55,      // vertical fov in the opening (degrees)
  overviewHfov: 30,    // horizontal fov framing the Teapot at the overview
  minOverviewVfov: 20,
  drift: 0.6,          // gentle forward drift in Parts A–B (parsecs)
};
export const TOUR = {
  travel: 0.42,        // share of each stop spent flying there (the rest is the orbit)
  fov: 52,             // vertical fov during the tour (wide, so other stars are seen coming)
  minHfov: 50,
  lift: 0.25,          // orbits rise a little, so she sees each star from above too
  homeBy: 0.6,         // share of the zoom-out (3B) by which the camera is back at Earth
  starRightDeg: 9,     // the toured star sits this many degrees right of centre (room for the card on the left)
  teapotLeftDeg: 8,    // 3C: the Teapot sits this many degrees left of centre (room for the message card)
  leanLook: 0.14,      // 3C: how far the view turns toward an opened star
  leanZoom: 0.12,      // 3C: how much it zooms in while the card is open
};
export const JOURNEY = {
  memoriesTravel: 14,  // Scene 4: parsecs flown toward Sagittarius past the planets
  memoriesFov: 40,
  turn: [0, 0.1],      // Scene 5: turn toward the galactic centre
  jump: [0.06, 0.45],  // the 26,000 light-year jump (streaks)
  arc: [0.45, 0.8],    // arc around the core
  dive: [0.8, 1],      // fly into the light
  arriveAt: 3000,      // parsecs from the centre when the jump ends
  arcTo: 700,
  diveTo: 420,         // the dive stops short of the light (no full-screen flash)
  arcDeg: 70,
  jumpFov: 50,
  streakFov: 12,       // extra fov at full speed
};
export const ENDING = {
  holdAt: 1100,        // Scenes 6–7: stay at the galaxy's heart, easing back to this distance (parsecs)
  orbitDeg: 100,       // and circling this far around the core across the two scenes
  turnPerSecond: 0.016,// gentle idle drift (radians per second)
};
// ─────────────────────────────────────────────────────────

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);  // cubic in-out
const UP = new THREE.Vector3(0, 1, 0);

// Each stop's share of Scene 3A: [start, arrive, end] in scene progress.
export function tourWindows(weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  return weights.map((w) => {
    const start = acc / total;
    acc += w;
    const end = acc / total;
    return { start, arrive: start + TOUR.travel * (end - start), end };
  });
}

function bezier(p0, p1, p2, p3, t, out) {
  const u = 1 - t;
  return out.set(0, 0, 0)
    .addScaledVector(p0, u * u * u).addScaledVector(p1, 3 * u * u * t)
    .addScaledVector(p2, 3 * u * t * t).addScaledVector(p3, t * t * t);
}

export function createCameraRig(camera, teapotPos, sgr) {
  const eps = teapotPos[8];
  // Where the camera looks at the overview: the Teapot's centre as seen from Earth.
  const centreDir = new THREE.Vector3();
  for (let i = 1; i <= 8; i++) centreDir.add(teapotPos[i].clone().normalize());
  centreDir.normalize();
  const overviewTarget = centreDir.clone().multiplyScalar(60);
  const origin = new THREE.Vector3();

  const side = new THREE.Vector3().crossVectors(centreDir, UP).normalize();
  const start = centreDir.clone().multiplyScalar(-CAM.startBack);
  const flight = new THREE.CatmullRomCurve3([
    start.clone().addScaledVector(centreDir, CAM.drift),
    start.clone().multiplyScalar(0.5).addScaledVector(side, CAM.curveSide).add(new THREE.Vector3(0, CAM.curveUp, 0)),
    origin.clone(),
  ], false, 'centripetal');

  const fitFov = (vfov, minHfovDeg) => {
    const fromH = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(minHfovDeg) / 2) / camera.aspect));
    return Math.max(vfov, fromH);
  };

  // ── Tour stops: fly in along the approach direction, then orbit the star ──
  const windows = tourWindows(sgr.stars.map((s) => s.weight));
  let prevExit = origin.clone(), prevOut = centreDir.clone(), prevLook = overviewTarget.clone();
  const stops = sgr.stars.map((s, i) => {
    const P = teapotPos[s.id];
    const R = s.radius * sgr.scale * s.orbit;
    const a = P.clone().sub(prevExit).normalize();               // approach direction
    const b = new THREE.Vector3().crossVectors(a, UP).normalize();
    if (i % 2) b.negate();                                        // alternate sides, so it never feels repetitive
    const sweep = THREE.MathUtils.degToRad(s.orbitDeg);
    const orbitAt = (th, out) => out.copy(P)
      .addScaledVector(a, -R * Math.cos(th))
      .addScaledVector(b, R * Math.sin(th))
      .addScaledVector(UP, R * TOUR.lift * Math.sin(th));
    const entry = orbitAt(0, new THREE.Vector3());
    const exit = orbitAt(sweep, new THREE.Vector3());
    const L = prevExit.distanceTo(entry);
    const stop = {
      P, orbitAt, sweep, win: windows[i],
      from: prevExit.clone(), fromLook: prevLook.clone(),
      c1: prevExit.clone().addScaledVector(i === 0 ? a : prevOut, L / 3),
      c2: entry.clone().addScaledVector(a, -L / 3),
      entry,
    };
    // leaving direction: outward from the star plus along the orbit, so the next flight never cuts through it
    const tangent = orbitAt(sweep + 0.01, new THREE.Vector3()).sub(exit).normalize();
    prevOut = exit.clone().sub(P).normalize().add(tangent).normalize();
    prevExit = exit;
    prevLook = P.clone();
    return stop;
  });
  const last = stops[stops.length - 1];
  const lastExit = prevExit.clone();
  const home = { c1: lastExit.clone().addScaledVector(prevOut, lastExit.length() / 4), c2: eps.clone().normalize().multiplyScalar(lastExit.length() / 3) };

  const look = new THREE.Vector3();
  const epsDir = eps.clone();

  function scene2(progress) {
    const a = progress.s2a, b = progress.s2b, c = ease(progress.s2c);
    if (progress.s2c <= 0) {
      camera.position.copy(start).addScaledVector(centreDir, CAM.drift * (0.4 * a + 0.6 * b));
      look.copy(epsDir);
      camera.fov = CAM.openingFov - 4 * smooth(0, 1, b);
    } else {
      flight.getPoint(c, camera.position);
      look.copy(epsDir).lerp(overviewTarget, smooth(0.15, 0.95, progress.s2c));
      camera.fov = THREE.MathUtils.lerp(CAM.openingFov - 4, fitFov(CAM.minOverviewVfov, CAM.overviewHfov), smooth(0.1, 1, progress.s2c));
    }
  }

  // Turn the view left by `weight` × starRightDeg, so what we look at sits to the right of centre
  const lookDir = new THREE.Vector3(), lookRight = new THREE.Vector3();
  function shiftStarRight(weight, deg = TOUR.starRightDeg) {
    lookDir.copy(look).sub(camera.position);
    const dist = lookDir.length();
    lookRight.crossVectors(lookDir, UP).normalize();
    look.addScaledVector(lookRight, -Math.tan(THREE.MathUtils.degToRad(deg)) * dist * weight);
  }

  // Turn the view from one target to another by angle (sliding the target point instead whips the
  // camera round next to the star it is leaving). Leaving a star often means turning ~180°, where
  // "left or right" is ambiguous, so each turn is planned once (`ref`, its angle where the turn
  // starts) and every frame takes the equivalent angle nearest that plan: no flip mid-turn.
  const dA = new THREE.Vector3(), dB = new THREE.Vector3();
  const yawOf = (v) => Math.atan2(v.x, v.z), pitchOf = (v) => Math.asin(THREE.MathUtils.clamp(v.y, -1, 1));
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));  // to (-π, π]
  // fromDir: the fixed direction the camera faced when the turn began (not re-aimed every frame)
  function turnToward(fromDir, to, t, ref) {
    dA.copy(fromDir);
    dB.copy(to).sub(camera.position).normalize();
    const dy = ref + wrap(yawOf(dB) - yawOf(dA) - ref);
    const yaw = yawOf(dA) + dy * t, pitch = THREE.MathUtils.lerp(pitchOf(dA), pitchOf(dB), t);
    look.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(10).add(camera.position);
  }
  const turnRef = (from, fromDir, to) => wrap(yawOf(to.clone().sub(from)) - yawOf(fromDir));
  stops.forEach((st) => {
    st.fromDir = st.fromLook.clone().sub(st.from).normalize();
    st.ref = turnRef(st.from, st.fromDir, st.P);
  });
  const homeDir = last.P.clone().sub(lastExit).normalize();
  const homeRef = turnRef(lastExit, homeDir, overviewTarget);

  function tour(p) {
    const k = Math.min(stops.length - 1, stops.findIndex((s) => p <= s.win.end));
    const s = stops[k];
    const tourFov = fitFov(TOUR.fov, TOUR.minHfov);
    if (p < s.win.arrive) {
      const u = (p - s.win.start) / (s.win.arrive - s.win.start);
      bezier(s.from, s.c1, s.c2, s.entry, ease(u), camera.position);
      turnToward(s.fromDir, s.P, smooth(0, 0.7, u), s.ref);
      camera.fov = k === 0 ? THREE.MathUtils.lerp(fitFov(CAM.minOverviewVfov, CAM.overviewHfov), tourFov, smooth(0, 0.5, u)) : tourFov;
      shiftStarRight(k === 0 ? smooth(0, 0.6, u) : 1);
    } else {
      const v = (p - s.win.arrive) / (s.win.end - s.win.arrive);
      s.orbitAt(s.sweep * smooth(0, 1, v), camera.position);
      look.copy(s.P);
      camera.fov = tourFov;
      shiftStarRight(1);
    }
  }

  function zoomOut(p) {
    const u = ease(Math.min(1, p / TOUR.homeBy));
    bezier(lastExit, home.c1, home.c2, origin, u, camera.position);
    turnToward(homeDir, overviewTarget, smooth(0, 0.8, u), homeRef);
    shiftStarRight(1 - smooth(0, 0.5, u));
    camera.fov = THREE.MathUtils.lerp(fitFov(TOUR.fov, TOUR.minHfov), fitFov(CAM.minOverviewVfov, CAM.overviewHfov), smooth(0.2, 1, u));
  }

  // Scene 4: drift forward toward Sagittarius, past the memory planets
  const overviewFov = () => fitFov(CAM.minOverviewVfov, CAM.overviewHfov);
  function memories(p) {
    const u = ease(p);
    camera.position.copy(centreDir).multiplyScalar(JOURNEY.memoriesTravel * u).addScaledVector(side, 0.3 * Math.sin(u * Math.PI));
    look.copy(overviewTarget);
    camera.fov = THREE.MathUtils.lerp(overviewFov(), fitFov(JOURNEY.memoriesFov, JOURNEY.memoriesFov), smooth(0, 0.2, p));
  }

  // Scene 5: turn, jump 26,000 light-years, arc around the core, fly into the light
  const { C, north } = FRAME;
  const s5start = centreDir.clone().multiplyScalar(JOURNEY.memoriesTravel);
  const approach = C.clone().sub(s5start).normalize();
  const arcSide = new THREE.Vector3().crossVectors(north, approach).normalize();
  const dStart = C.distanceTo(s5start);
  const logLerp = (a, b, t) => Math.exp(THREE.MathUtils.lerp(Math.log(a), Math.log(b), t));
  const fromDir = new THREE.Vector3(), toDir = new THREE.Vector3();
  function galaxyHeart(p) {
    const j = smooth(...JOURNEY.jump, p), a = smooth(...JOURNEY.arc, p), d = smooth(...JOURNEY.dive, p);
    const memFov = fitFov(JOURNEY.memoriesFov, JOURNEY.memoriesFov);
    const streak = smooth(JOURNEY.jump[0], JOURNEY.jump[0] + 0.12, p) * (1 - smooth(JOURNEY.jump[1] - 0.12, JOURNEY.jump[1], p));
    if (p < JOURNEY.arc[0]) {
      camera.position.copy(C).addScaledVector(approach, -logLerp(dStart, JOURNEY.arriveAt, j));
      fromDir.copy(overviewTarget).sub(camera.position).normalize();
      toDir.copy(approach);
      look.copy(camera.position).addScaledVector(fromDir.lerp(toDir, smooth(...JOURNEY.turn, p)).normalize(), 100);
      camera.fov = THREE.MathUtils.lerp(memFov, JOURNEY.jumpFov, smooth(...JOURNEY.turn, p)) + JOURNEY.streakFov * streak;
    } else {
      const th = THREE.MathUtils.degToRad(JOURNEY.arcDeg) * a;
      const R = d > 0 ? logLerp(JOURNEY.arcTo, JOURNEY.diveTo, d) : logLerp(JOURNEY.arriveAt, JOURNEY.arcTo, a);
      camera.position.copy(C)
        .addScaledVector(approach, -R * Math.cos(th))
        .addScaledVector(arcSide, R * Math.sin(th))
        .addScaledVector(north, R * 0.3 * Math.sin(th));
      look.copy(C);
      camera.fov = JOURNEY.jumpFov;
    }
    return streak;
  }

  // Scene 3C: when she opens a star, the view leans a little toward it (amt 0–1, set by main.js)
  const lean = { target: new THREE.Vector3(), amt: 0 };
  const out = { streak: 0 };

  return {
    overviewTarget,
    centreDir,
    windows,
    lean,
    out,
    update(progress, t = 0) {
      out.streak = 0;
      if (progress.s6 > 0) {
        // Scenes 6–7: the same background continues: the camera stays at the galaxy's heart,
        // easing back and slowly circling the core while "Happy Birthday" and the wish happen
        const s6 = progress.s6, s7 = progress.s7 || 0;
        const th = THREE.MathUtils.degToRad(JOURNEY.arcDeg + ENDING.orbitDeg * (s6 * 0.6 + s7 * 0.4)) + ENDING.turnPerSecond * t * smooth(0, 0.2, s6);
        const R = logLerp(JOURNEY.diveTo, ENDING.holdAt, smooth(0, 0.4, s6));
        camera.position.copy(C)
          .addScaledVector(approach, -R * Math.cos(th))
          .addScaledVector(arcSide, R * Math.sin(th))
          .addScaledVector(north, R * 0.3 * Math.sin(th));
        look.copy(C);
        camera.fov = JOURNEY.jumpFov;
      } else if (progress.s5 > 0) out.streak = galaxyHeart(progress.s5);
      else if (progress.s4 > 0) memories(progress.s4);
      else if (progress.s3b > 0) {
        zoomOut(progress.s3b);
        const s3c = progress.s3c || 0;  // ease the Teapot to the left while she chooses, and back before Scene 4
        if (s3c > 0) shiftStarRight(-smooth(0, 0.12, s3c) * (1 - smooth(0.88, 1, s3c)), TOUR.teapotLeftDeg);
      }
      else if (progress.s3a > 0) tour(progress.s3a);
      else scene2(progress);
      if (lean.amt > 0.001) {
        look.lerp(lean.target, lean.amt * TOUR.leanLook);
        camera.fov *= 1 - lean.amt * TOUR.leanZoom;
      }
      camera.up.copy(UP);
      camera.lookAt(look);
      camera.updateProjectionMatrix();
    },
  };
}
