// The Milky Way band along the real galactic plane, denser and warmer toward Sagittarius,
// with dust lanes and the Lagoon and Trifid nebulae. A sky-sphere shader for the soft light,
// plus a particle layer for sparkle.
import * as THREE from 'three';
import { raDecDir } from './sky.js';

// ── Tunables ─────────────────────────────────────────────
export const MW = {
  particles: 40000,
  glow: 0.26,          // brightness of the band light (kept low: black should dominate)
  particleGlow: 0.4,   // brightness of the particle sparkle
  farStars: 30000,     // faint background stars all over the sky
  farGlow: 0.6,        // their brightness (kept low so text stays readable)
  dust: 0.75,          // 0–1 how dark the dust lanes are
  nebula: 0.8,         // Lagoon / Trifid brightness
  grain: 700,          // size of the speckle: higher = finer grain (too high shimmers while moving)
  radius: 5000,
};
// ─────────────────────────────────────────────────────────

// Equatorial → galactic (J2000), rows.
const T = [
  [-0.0548755604, -0.8734370902, -0.4838350155],
  [0.4941094279, -0.4448296300, 0.7469822445],
  [-0.8676661490, -0.1980763734, 0.4559837762],
];
// three.js direction → equatorial: eq = (x, -z, y)
const P = new THREE.Matrix3().set(1, 0, 0, 0, 0, -1, 0, 1, 0);
const threeToGal = new THREE.Matrix3().set(...T.flat()).multiply(P);
const galToThree = threeToGal.clone().transpose();  // orthonormal

export const galDir = (l, b) => new THREE.Vector3(Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)).applyMatrix3(galToThree);

export const NOISE = /* glsl */`
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float sq(float x) { return x * x; }  // pow(x, 2.0) is NaN for negative x on many GPUs: black blinking blocks
  float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 1.7; a *= 0.5; } return s; }
`;

function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); }

export function createMilkyWay() {
  const group = new THREE.Group();
  const reveal = { value: 0 };

  // Soft band light on a sky sphere
  const band = new THREE.Mesh(
    new THREE.SphereGeometry(MW.radius, 96, 48),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      transparent: true,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uReveal: reveal,
        uToGal: { value: threeToGal },
        uGlow: { value: MW.glow },
        uDust: { value: MW.dust },
        uNebula: { value: MW.nebula },
        uGrain: { value: MW.grain },
        uLagoon: { value: raDecDir(270.92, -24.38) },
        uTrifid: { value: raDecDir(270.60, -23.03) },
      },
      vertexShader: /* glsl */`
        varying vec3 vDir;
        void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */`
        precision highp float;
        uniform float uReveal, uGlow, uDust, uNebula, uGrain; uniform mat3 uToGal; uniform vec3 uLagoon, uTrifid;
        varying vec3 vDir;
        ${NOISE}
        void main() {
          vec3 d = normalize(vDir);
          vec3 g = uToGal * d;
          float b = asin(clamp(g.z, -1.0, 1.0));
          float l = atan(g.y, g.x);
          float centre = exp(-sq(l / 0.62));                   // 1 toward Sagittarius
          float sigma = 0.075 + 0.13 * centre;                       // the band widens into the bulge
          float band = exp(-sq(b / sigma)) + 0.3 * centre * exp(-sq(length(vec2(l, b)) / 0.32));
          float clouds = smoothstep(0.4, 0.85, fbm(d * 7.0));      // patchy, with black gaps
          float lane = fbm(d * 11.0 + 7.0) * exp(-sq((b - 0.012 * sin(l * 5.0)) / (sigma * 0.38)));
          float dust = smoothstep(0.38, 0.75, lane) * uDust;
          float grain = sq(hash(floor(d * uGrain)));                  // speckle, like countless unresolved stars, not a haze
          float I = band * clouds * (1.0 - dust) * (0.28 + 0.55 * centre) * grain * 2.4;
          vec3 col = mix(vec3(0.78, 0.84, 0.95), vec3(0.95, 0.88, 0.78), centre * 0.6) * I * uGlow;
          // faint pink and pale-blue nebula glow inside the band
          float n2 = fbm(d * 18.0 + 3.0);
          col += mix(vec3(1.0, 0.52, 0.70), vec3(0.55, 0.72, 1.0), step(0.5, fbm(d * 4.0))) * smoothstep(0.6, 0.78, n2) * band * 0.05 * uGlow;
          // Lagoon (M8) and Trifid (M20)
          float lag = exp(-sq(length(d - uLagoon) / 0.012)) * (0.5 + fbm(d * 500.0)) * (1.0 - 0.7 * smoothstep(0.45, 0.6, fbm(d * 300.0 + 2.0)));
          float tri = exp(-sq(length(d - uTrifid) / 0.0065)) * (0.5 + fbm(d * 700.0 + 5.0));
          col += (vec3(1.0, 0.46, 0.64) * lag + mix(vec3(1.0, 0.5, 0.68), vec3(0.5, 0.7, 1.0), 0.5) * tri) * uNebula;
          gl_FragColor = vec4(col * uReveal, 1.0);
        }`,
    })
  );
  band.frustumCulled = false;
  group.add(band);

  // Particle sparkle along the plane
  const n = MW.particles;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
  const blue = new THREE.Color('#BFD4FF'), warm = new THREE.Color('#FFC98A'), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const l = Math.random() < 0.55 ? gauss() * 0.55 : (Math.random() * 2 - 1) * Math.PI;
    const centre = Math.exp(-((l / 0.6) ** 2));
    const b = gauss() * (0.04 + 0.11 * centre);
    const lane = Math.exp(-(((b - 0.012 * Math.sin(l * 5)) / 0.018) ** 2)) * (0.5 + 0.5 * Math.sin(l * 11 + 2));
    const bright = (0.3 + 0.9 * centre) * (1 - 0.5 * lane) * (0.35 + 0.65 * Math.random());
    galDir(l, b).multiplyScalar(MW.radius * 0.9).toArray(pos, i * 3);
    c.copy(blue).lerp(warm, centre * 0.8).multiplyScalar(bright).toArray(col, i * 3);
    size[i] = 1 + Math.random() * 1.4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const pixelRatio = { value: 1 };
  const sparkle = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    uniforms: { uReveal: reveal, uPixelRatio: pixelRatio, uGlow: { value: MW.particleGlow } },
    vertexShader: /* glsl */`
      attribute float size; uniform float uPixelRatio; varying vec3 vColor;
      void main() { vColor = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * uPixelRatio; }`,
    fragmentShader: /* glsl */`
      uniform float uReveal, uGlow; varying vec3 vColor;
      void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float a = max(0.0, 1.0 - dot(p, p)); gl_FragColor = vec4(vColor * a * a * uReveal * uGlow, 1.0); }`,
  }));
  sparkle.frustumCulled = false;
  group.add(sparkle);

  // A deep field of faint stars all over the sky: more stars, a little sparkle, never brighter than the text
  const fn = MW.farStars;
  const fpos = new Float32Array(fn * 3), fcol = new Float32Array(fn * 3), fsize = new Float32Array(fn);
  const v = new THREE.Vector3(), white = new THREE.Color('#E8F1FF'), pale = new THREE.Color('#BFD4FF'), gold = new THREE.Color('#FFE2B8');
  for (let i = 0; i < fn; i++) {
    v.randomDirection().multiplyScalar(MW.radius * 0.95).toArray(fpos, i * 3);
    const b = MW.farGlow * Math.pow(Math.random(), 2.2) * (Math.random() < 0.03 ? 3 : 1);  // mostly faint, a few brighter
    c.copy(Math.random() < 0.8 ? white : Math.random() < 0.5 ? pale : gold).multiplyScalar(b).toArray(fcol, i * 3);
    fsize[i] = 0.9 + Math.random() * 1.1;
  }
  const fgeo = new THREE.BufferGeometry();
  fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  fgeo.setAttribute('color', new THREE.BufferAttribute(fcol, 3));
  fgeo.setAttribute('size', new THREE.BufferAttribute(fsize, 1));
  const far = new THREE.Points(fgeo, sparkle.material.clone());
  far.material.uniforms = { uReveal: reveal, uPixelRatio: pixelRatio, uGlow: { value: 1 } };
  far.frustumCulled = false;
  group.add(far);

  return {
    group,
    reveal,
    pixelRatio,
    followCamera(camera) { group.position.copy(camera.position); },  // infinitely far: no parallax
  };
}
