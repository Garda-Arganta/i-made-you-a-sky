// The real night sky: ~8,900 catalogue stars at their true 3D positions.
// Brightness is computed from where the camera is, so flying through them gives real parallax.
import * as THREE from 'three';

// ── Tunables ─────────────────────────────────────────────
export const SKY = {
  size: 1.3,           // base point size (CSS px) of the faintest star
  sizePerMag: 0.7,     // extra px per magnitude brighter
  maxSize: 10,
  maxBright: 2.0,      // cap on the brightest stars (above 1 they bloom)
  brightnessGamma: 0.45,
  twinkle: 0.22,       // 0 = none
  tintToPalette: 0.12, // pull star colours slightly toward pale blue
  saturation: 1.45,    // >1 makes orange giants read orange
};
// ─────────────────────────────────────────────────────────

// HYG equatorial (x→RA 0h, z→north pole) to three.js (y up = north).
export const toThree = (x, y, z) => new THREE.Vector3(x, z, -y);

export function raDecDir(raDeg, decDeg) {
  const ra = THREE.MathUtils.degToRad(raDeg), dec = THREE.MathUtils.degToRad(decDeg);
  return toThree(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec));
}

// B–V colour index → RGB via temperature (Ballesteros) and a blackbody fit.
function bvToColor(bv) {
  bv = Math.min(2, Math.max(-0.4, bv));
  const t = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62)) / 100;
  const r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332);
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  const c = new THREE.Color(...[r, g, b].map((v) => Math.min(255, Math.max(0, v)) / 255));
  const lum = (c.r + c.g + c.b) / 3;
  c.setRGB(...['r', 'g', 'b'].map((k) => Math.max(0, lum + (c[k] - lum) * SKY.saturation)));
  return c.lerp(new THREE.Color('#BFE3FF'), SKY.tintToPalette);
}

export async function createSky(url, reducedMotion) {
  const buf = await (await fetch(url)).arrayBuffer();
  const n = new DataView(buf).getUint32(0, true);
  const f = new Float32Array(buf, 4, n * 5);
  const ids = new Uint8Array(buf, 4 + n * 20, n);

  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const absmag = new Float32Array(n), phase = new Float32Array(n), teapot = new Float32Array(n);
  const magFromEarth = new Float32Array(n);  // sorted bright → faint (file is sorted)
  const teapotPos = {};                        // tour id 1–8 → Vector3

  for (let i = 0; i < n; i++) {
    const v = toThree(f[i * 5], f[i * 5 + 1], f[i * 5 + 2]);
    v.toArray(pos, i * 3);
    absmag[i] = f[i * 5 + 3];
    magFromEarth[i] = absmag[i] + 5 * Math.log10(v.length() / 10);
    bvToColor(f[i * 5 + 4]).toArray(col, i * 3);
    phase[i] = Math.random();
    teapot[i] = ids[i];
    if (ids[i]) teapotPos[ids[i]] = v;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('absmag', new THREE.BufferAttribute(absmag, 1));
  geo.setAttribute('phase', new THREE.BufferAttribute(phase, 1));
  geo.setAttribute('teapot', new THREE.BufferAttribute(teapot, 1));

  const uniforms = {
    uMagLimit: { value: -3 },   // stars fainter than this (seen from Earth) are hidden
    uEpsilon: { value: 0 },     // Epsilon (her star) has its own fade
    uTeapotBoost: { value: 0 }, // 0–1: make the 8 Teapot stars stand out at the overview
    uTime: { value: 0 },
    uTwinkle: { value: reducedMotion ? 0 : SKY.twinkle },
    uPixelRatio: { value: 1 },
    uSize: { value: SKY.size },
    uSizePerMag: { value: SKY.sizePerMag },
    uMaxSize: { value: SKY.maxSize },
    uGamma: { value: SKY.brightnessGamma },
    uMaxBright: { value: SKY.maxBright },
    uSizeScale: { value: 1 },   // 1 = medium; smaller once the sky is full
    uDimOthers: { value: 0 },   // 0–1: dim every star except the 8 Teapot stars
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute float absmag; attribute float phase; attribute float teapot;
      uniform float uMagLimit, uEpsilon, uTeapotBoost, uTime, uTwinkle, uPixelRatio, uSize, uSizePerMag, uMaxSize, uGamma, uMaxBright, uSizeScale, uDimOthers;
      varying vec3 vColor; varying float vAlpha;
      float log10(float x) { return log2(x) * 0.30103; }
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = max(length(position - cameraPosition), 0.05);
        float m = absmag + 5.0 * log10(d / 10.0);                    // apparent magnitude from the camera
        float mEarth = absmag + 5.0 * log10(length(position) / 10.0);
        bool isTeapot = teapot > 0.5;
        bool isEpsilon = teapot > 7.5;
        float reveal = isEpsilon ? uEpsilon : smoothstep(uMagLimit + 0.35, uMagLimit - 0.35, mEarth);
        float boost = isTeapot ? uTeapotBoost : 0.0;
        float bright = clamp(pow(10.0, -0.4 * (m - 1.0) * uGamma), 0.05, uMaxBright) * (1.0 + 0.6 * boost) * (isTeapot ? 1.0 : 1.0 - uDimOthers);
        float tw = 1.0 + uTwinkle * sin(uTime * (1.1 + phase * 2.3) + phase * 6.283) * smoothstep(1.0, 5.0, m);
        float size = clamp(uSize + uSizePerMag * max(6.5 - m, 0.0), uSize, uMaxSize) * (isTeapot ? 1.0 + 0.45 * boost : uSizeScale);
        gl_PointSize = reveal > 0.001 ? size * uPixelRatio : 0.0;
        vColor = color;
        float near = isTeapot ? smoothstep(0.2, 1.5, d) : 1.0;  // hand over to the close-up sphere
        vAlpha = bright * reveal * tw * near;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vColor; varying float vAlpha;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(p, p);
        if (r2 > 1.0) discard;
        float light = (exp(-r2 * 16.0) + 0.3 * exp(-r2 * 4.0)) * (1.0 - r2);  // the extra halo replaces wide bloom
        gl_FragColor = vec4(vColor * light * vAlpha, 1.0);
      }`,
    vertexColors: true,
  });

  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;

  // How many stars are visible for a magnitude limit (for the counter).
  const countVisible = (limit) => {
    let lo = 0, hi = n;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (magFromEarth[mid] <= limit) lo = mid + 1; else hi = mid; }
    return lo;
  };

  return { points, uniforms, teapotPos, countVisible, total: n };
}
