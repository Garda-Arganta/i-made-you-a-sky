// The heart of the galaxy: the streak jump, the golden bulge with swirling dust lanes and
// blue clusters at its edges, and Sagittarius A* (a dark point with a ring of bent light).
import * as THREE from 'three';
import { raDecDir } from './sky.js';
import { galDir } from './milkyway.js';

// ── Tunables ─────────────────────────────────────────────
export const CORE = {
  distance: 8000,      // parsecs to the galactic centre (≈ 26,000 light-years)
  particles: 10000,   // was 22000; fewer so Happy Birthday runs smooth on laptops
  bulgeShare: 0.68,    // the rest of the particles form the disk and its arms
  bulgeScale: 420,     // parsecs
  diskRadius: 2600,
  size: 2.2,           // px
  glowSize: 600,       // parsecs across, the soft central glow
  sgrDark: 4,          // parsecs: radius of the dark centre
  sgrRing: 6.5,        // parsecs: radius of the ring of bent light
  streaks: 1400,
  streakRange: 220,
};
// ─────────────────────────────────────────────────────────

// Where everything is: centre C, galactic north, and two in-plane axes (e1 points back toward us).
const dir = raDecDir(266.405, -28.936);
const north = galDir(0, Math.PI / 2);
export const FRAME = {
  dir,
  C: dir.clone().multiplyScalar(CORE.distance),
  north,
  e1: dir.clone().negate().projectOnPlane(north).normalize(),
};
FRAME.e2 = new THREE.Vector3().crossVectors(north, FRAME.e1).normalize();

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

function makeParticles(reveal, pixelRatio) {
  const n = CORE.particles;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const gold = new THREE.Color('#FFD7A0'), white = new THREE.Color('#FFF6EA'), blue = new THREE.Color('#9CC2FF'), c = new THREE.Color();
  const { C, north: N, e1, e2 } = FRAME;
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    let x, y, z, bright;
    if (Math.random() < CORE.bulgeShare) {
      const r = -CORE.bulgeScale * Math.log(1 - Math.random() * 0.999);
      v.randomDirection().multiplyScalar(r);
      x = v.x; y = v.y * 0.55; z = v.z;
      c.copy(gold).lerp(white, Math.exp(-r / 160));
      bright = 0.55 + 0.6 * Math.random() + 1.2 * Math.exp(-r / 140);
    } else {
      const R = 250 + Math.pow(Math.random(), 0.7) * CORE.diskRadius;
      const th = (Math.random() < 0.5 ? 0 : Math.PI) + 2.2 * Math.log(R / 250) + gauss() * 0.35;  // two spiral arms
      x = Math.cos(th) * R; z = Math.sin(th) * R; y = gauss() * 40;
      c.copy(gold).lerp(blue, THREE.MathUtils.smoothstep(R, 700, 1900));
      bright = 0.4 + 0.7 * Math.random();
    }
    // swirling dust lanes: dim particles near the plane along a spiral pattern
    const r = Math.hypot(x, z);
    const lane = Math.exp(-((y / 45) ** 2)) * (0.5 + 0.5 * Math.sin(2 * Math.atan2(z, x) - 2.8 * Math.log(r + 1))) * THREE.MathUtils.smoothstep(r, 80, 220);
    bright *= 1 - 0.88 * lane;
    v.copy(C).addScaledVector(e1, x).addScaledVector(N, y).addScaledVector(e2, z).toArray(pos, i * 3);
    c.multiplyScalar(bright).toArray(col, i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { uReveal: reveal, uPixelRatio: pixelRatio, uSize: { value: CORE.size } },
    vertexShader: /* glsl */`
      uniform float uPixelRatio, uSize; varying vec3 vColor;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * clamp(800.0 / -mv.z, 0.7, 5.0) * uPixelRatio;
        vColor = color;
      }`,
    fragmentShader: /* glsl */`
      uniform float uReveal; varying vec3 vColor;
      void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float a = max(0.0, 1.0 - dot(p, p)); gl_FragColor = vec4(vColor * a * a * uReveal * 0.6, 1.0); }`,
  }));
  pts.frustumCulled = false;
  return pts;
}

function billboard(size, fragmentShader, uniforms, opts = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, uniforms,
    vertexShader: /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader,
    ...opts,
  }));
  m.position.copy(FRAME.C);
  m.frustumCulled = false;
  return m;
}

function makeStreaks() {
  const n = CORE.streaks;
  const pos = new Float32Array(n * 6), end = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const r = 6 + Math.random() * 40, a = Math.random() * Math.PI * 2, z = Math.random() * CORE.streakRange;
    for (let e = 0; e < 2; e++) {
      pos.set([Math.cos(a) * r, Math.sin(a) * r, z], (i * 2 + e) * 3);
      end[i * 2 + e] = e;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const uniforms = { uTravel: { value: 0 }, uLen: { value: 0 }, uRange: { value: CORE.streakRange }, uI: { value: 0 } };
  const lines = new THREE.LineSegments(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: /* glsl */`
      attribute float aEnd; uniform float uTravel, uLen, uRange; varying float vA;
      void main() {
        float z = -uRange + mod(position.z + uTravel, uRange);   // stars rush toward the camera
        vA = (1.0 - aEnd) * smoothstep(-uRange, -uRange * 0.6, z) * smoothstep(0.0, -8.0, z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, z - uLen * aEnd, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float uI; varying float vA;
      void main() { gl_FragColor = vec4(vec3(0.75, 0.86, 1.0) * vA * uI, 1.0); }`,
  }));
  lines.frustumCulled = false;
  lines.renderOrder = 4;
  return { lines, uniforms };
}

export function createCore() {
  const group = new THREE.Group();
  const reveal = { value: 0 };
  const pixelRatio = { value: 1 };

  const glow = billboard(CORE.glowSize, /* glsl */`
    uniform float uReveal; varying vec2 vUv;
    void main() {
      float d = length(vUv - 0.5) * 2.0;
      vec3 c = mix(vec3(1.0, 0.74, 0.45), vec3(1.0, 0.96, 0.9), exp(-d * d * 40.0));
      float I = exp(-d * d * 12.0) * 0.6 + exp(-d * 5.0) * 0.12;
      gl_FragColor = vec4(c * I * uReveal * pow(max(1.0 - d, 0.0), 2.0), 1.0);  // fades to nothing at the edge
    }`, { uReveal: reveal }, { blending: THREE.AdditiveBlending });

  // Sagittarius A*: dark centre + a thin ring, brighter on one side (light bent around it).
  // Premultiplied: rgb adds the ring, alpha darkens what's behind.
  const sgrSize = CORE.sgrRing * 4;
  const sgr = billboard(sgrSize, /* glsl */`
    uniform float uReveal, uDark, uRing, uSize, uTime; varying vec2 vUv;
    float sq(float x) { return x * x; }
    void main() {
      vec2 p = (vUv - 0.5) * uSize;
      float d = length(p);
      float a = atan(p.y, p.x);
      float dark = smoothstep(uDark * 1.05, uDark * 0.8, d) * 0.97;
      float ring = exp(-sq((d - uRing) / (uRing * 0.12))) * (1.0 + 0.7 * cos(a - 0.6 + 0.05 * sin(uTime * 0.5)));
      ring += exp(-sq((d - uRing) / (uRing * 0.45))) * 0.25;
      gl_FragColor = vec4(vec3(1.0, 0.85, 0.62) * ring * uReveal * 1.4, dark * uReveal);
    }`, {
    uReveal: { value: 0 }, uDark: { value: CORE.sgrDark }, uRing: { value: CORE.sgrRing }, uSize: { value: sgrSize }, uTime: { value: 0 },
  }, { premultipliedAlpha: true, blending: THREE.NormalBlending });
  sgr.renderOrder = 3;

  const particles = makeParticles(reveal, pixelRatio);
  const streaks = makeStreaks();
  group.add(particles, glow, sgr, streaks.lines);

  return {
    group,
    pixelRatio,
    centre: FRAME.C,
    // reveal: core fades in; streak: 0–1 strength of the jump; travel: how far the streaks have rushed
    update(camera, { reveal: r, streak, travel, sgr: s }, t) {
      group.visible = r > 0.001 || streak > 0.001;
      if (!group.visible) return;
      reveal.value = r;
      sgr.material.uniforms.uReveal.value = s;
      sgr.material.uniforms.uTime.value = t;
      glow.quaternion.copy(camera.quaternion);
      sgr.quaternion.copy(camera.quaternion);
      streaks.lines.position.copy(camera.position);
      streaks.lines.quaternion.copy(camera.quaternion);
      streaks.uniforms.uI.value = streak;
      streaks.uniforms.uLen.value = streak * 70;
      streaks.uniforms.uTravel.value = travel;
    },
  };
}
