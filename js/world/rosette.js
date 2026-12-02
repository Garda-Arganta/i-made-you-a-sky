// The Rosette Nebula: a red flower of glowing gas, a dark heart with dust globules, young blue stars inside.
// Drawn in code on a screen-sized layer (it sits in front of the camera, so it's always framed).
import * as THREE from 'three';
import { NOISE } from './milkyway.js';

export function createRosette() {
  const uniforms = {
    uReveal: { value: 0 },
    uScale: { value: 0.4 },   // nebula radius as a share of the screen height
    uAspect: { value: innerWidth / innerHeight },
    uTime: { value: 0 },
  };
  addEventListener('resize', () => { uniforms.uAspect.value = innerWidth / innerHeight; });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      varying vec2 vP;
      void main() { vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */`
      precision highp float;
      uniform float uReveal, uScale, uAspect, uTime; varying vec2 vP;
      ${NOISE}
      void main() {
        vec2 p = vec2(vP.x * uAspect, vP.y) / uScale;
        float r = length(p), a = atan(p.y, p.x);
        float n = fbm(vec3(p * 2.2, 1.3 + uTime * 0.01));
        float fil = smoothstep(0.35, 0.8, fbm(vec3(p * 6.0, 4.1)));
        float petals = 0.5 + 0.5 * cos(6.0 * a + 2.5 * n);                 // six soft petals
        float rr = r * (1.0 + 0.14 * (petals - 0.5) + 0.3 * (n - 0.5));
        float ring = exp(-sq((rr - 0.55) / 0.27));
        float outer = exp(-sq(rr / 1.0)) * 0.25 * (0.5 + n);
        float I = (ring * (0.5 + 0.9 * fil) + outer) * smoothstep(0.1, 0.4, rr);   // hollow heart
        float glob = smoothstep(0.6, 0.7, fbm(vec3(p * 14.0, 9.0))) * exp(-sq((rr - 0.38) / 0.09));
        I *= 1.0 - 0.85 * glob;                                             // dark dust globules on the inner rim
        vec3 col = mix(vec3(0.85, 0.10, 0.18), vec3(1.0, 0.55, 0.66), 0.7 * exp(-sq((rr - 0.4) / 0.17))) * I;
        col += vec3(0.45, 0.32, 0.70) * exp(-sq(r / 0.36)) * 0.32 * (0.4 + n);    // violet haze in the heart
        // the young blue cluster: scattered (jittered in each cell), some big and bright
        vec2 g = p * 16.0, id = floor(g);
        float h = hash(vec3(id, 3.0));
        vec2 f = fract(g) - 0.5 - 0.3 * (vec2(hash(vec3(id, 5.0)), hash(vec3(id, 7.0))) - 0.5);
        float big = 1.0 + 2.0 * step(0.97, h);
        col += vec3(0.65, 0.82, 1.0) * step(0.86, h) * exp(-dot(f, f) * 90.0 / big) * big * exp(-sq(r / 0.42)) * 1.6;
        col *= 1.0 - smoothstep(1.1, 1.7, r);
        gl_FragColor = vec4(col * uReveal * 0.75, 1.0);
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  mesh.visible = false;
  return {
    mesh,
    update(reveal, scale, t) {
      mesh.visible = reveal > 0.001;
      uniforms.uReveal.value = reveal;
      uniforms.uScale.value = scale;
      uniforms.uTime.value = t;
    },
  };
}
