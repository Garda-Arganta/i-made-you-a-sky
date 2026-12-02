// Close-up star material: boiling granulation, limb darkening, optional gravity darkening (Epsilon),
// plus a camera-facing corona glow.
import * as THREE from 'three';
import { NOISE } from './milkyway.js';

// ── Tunables ─────────────────────────────────────────────
export const STAR = {
  brightness: 1.9,   // surface brightness (above 1 feeds the bloom)
  limb: 0.65,        // 0 = flat disc, 1 = very dark edges
  boilSpeed: 0.035,  // granulation drift speed
  corona: 1.2,
  coronaSize: 5,     // corona radius in star radii
};
// ─────────────────────────────────────────────────────────

export function createStarMaterial({ color, granulation = 0.5, pole = 0 }) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,  // a faint, fading star must not cut a dark hole in the sky behind it
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uGran: { value: granulation },
      uPole: { value: pole },          // gravity darkening: poles brighter and bluer
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uBright: { value: STAR.brightness },
      uLimb: { value: STAR.limb },
      uBoil: { value: STAR.boilSpeed },
    },
    vertexShader: /* glsl */`
      varying vec3 vObj; varying vec3 vN; varying vec3 vView;
      void main() {
        vObj = position;
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uGran, uPole, uTime, uIntensity, uBright, uLimb, uBoil;
      varying vec3 vObj; varying vec3 vN; varying vec3 vView;
      ${NOISE}
      void main() {
        float mu = clamp(dot(normalize(vN), normalize(vView)), 0.0, 1.0);
        float limb = 1.0 - uLimb * (1.0 - pow(mu, 0.6));
        vec3 p = normalize(vObj);
        float big = fbm(p * 4.0 + vec3(0.0, uTime * uBoil, 0.0));
        float cells = fbm(p * 26.0 - vec3(uTime * uBoil * 2.0));
        // gentle granulation: soft large patches, fine cells, so the surface reads smooth from a distance
        float gran = 1.0 + uGran * ((big - 0.5) * 0.5 + (cells - 0.5) * 0.3);
        gran -= uGran * 0.15 * smoothstep(0.36, 0.22, big);            // a few faint darker spots
        float pole = abs(p.y);
        vec3 col = mix(uColor, uColor * vec3(0.82, 0.94, 1.25), uPole * pole) * (1.0 + uPole * 0.45 * (pole - 0.5));
        col = col * limb * gran * uBright + uColor * pow(1.0 - mu, 3.0) * 0.35;
        gl_FragColor = vec4(col * uIntensity, 1.0);
      }`,
  });
}

export function createCorona(color, radius) {
  const size = radius * STAR.coronaSize * 2;
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uIntensity: { value: 1 }, uStrength: { value: STAR.corona }, uInner: { value: 1 / STAR.coronaSize } },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uIntensity, uStrength, uInner; varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;                  // 0 centre → 1 edge
        float x = max(d - uInner, 0.0) / (1.0 - uInner);    // 0 at the star's surface
        // three soft layers and a long fade to the edge: no visible steps or ring
        float glow = exp(-x * 9.0) * 0.7 + exp(-x * 3.5) * 0.3 + exp(-x * 1.4) * 0.12;
        float edge = clamp(1.0 - d, 0.0, 1.0); edge = edge * edge * (3.0 - 2.0 * edge);  // 0 beyond the circle: no square
        gl_FragColor = vec4(uColor * glow * uStrength * uIntensity * edge, 1.0);
      }`,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
}
