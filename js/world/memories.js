// Memory planets: small blue worlds with banded clouds, lit from the galactic centre,
// a soft glowing atmosphere and a slow spin. Placed along the Scene 4 flight path.
import * as THREE from 'three';
import { NOISE } from './milkyway.js';
import { FRAME } from './core.js';

// ── Tunables ─────────────────────────────────────────────
export const PLANETS = {
  radius: 0.12,        // parsecs (a visual size)
  firstAt: 3,          // parsecs from Earth along the flight
  lastAt: 12,
  sideOffset: 0.75,    // how far beside the path they float
  spin: 0.06,
  palettes: [          // [deep, light] surface colours, one per planet
    ['#0B2A6B', '#7CC4FF'],
    ['#123A5C', '#9FE3F0'],
    ['#1B2160', '#A9B8FF'],
    ['#0A3050', '#BFE3FF'],
    ['#22306E', '#8FD0FF'],
  ],
};
// ─────────────────────────────────────────────────────────

const SPHERE = new THREE.SphereGeometry(1, 64, 48);

function planetMaterial(deep, light) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDeep: { value: new THREE.Color(deep) },
      uLight: { value: new THREE.Color(light) },
      uSun: { value: FRAME.dir.clone().negate().add(new THREE.Vector3(0.3, 0.5, 0)).normalize() },  // lit from our side, so we see their day side
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */`
      varying vec3 vObj; varying vec3 vWN; varying vec3 vView;
      void main() {
        vObj = position;
        vWN = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vView = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uDeep, uLight, uSun; uniform float uTime;
      varying vec3 vObj; varying vec3 vWN; varying vec3 vView;
      ${NOISE}
      void main() {
        vec3 p = normalize(vObj);
        float bands = fbm(vec3(p.x * 2.0, p.y * 9.0 + fbm(p * 3.0) * 2.5, p.z * 2.0));
        vec3 surf = mix(uDeep, uLight, smoothstep(0.3, 0.75, bands));
        float lambert = max(dot(normalize(vWN), uSun), 0.0);
        float rim = pow(1.0 - max(dot(normalize(vWN), vView), 0.0), 3.0);
        vec3 c = surf * (0.18 + 0.95 * lambert) + vec3(0.55, 0.8, 1.0) * rim * 0.9;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

function atmosphereMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      varying vec3 vWN; varying vec3 vView;
      void main() {
        vWN = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vView = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vWN; varying vec3 vView;
      void main() {
        float f = pow(1.0 - abs(dot(normalize(vWN), vView)), 2.0);
        gl_FragColor = vec4(vec3(0.45, 0.72, 1.0) * f * 0.9, 1.0);
      }`,
  });
}

// count: how many memories. centreDir: the direction of the Scene 4 flight.
export function createMemories(count, centreDir) {
  const group = new THREE.Group();
  const side = new THREE.Vector3().crossVectors(centreDir, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(side, centreDir).normalize();
  const planets = [];
  for (let k = 0; k < count; k++) {
    const [deep, light] = PLANETS.palettes[k % PLANETS.palettes.length];
    const d = count === 1 ? (PLANETS.firstAt + PLANETS.lastAt) / 2 : THREE.MathUtils.lerp(PLANETS.firstAt, PLANETS.lastAt, k / (count - 1));
    const g = new THREE.Group();
    g.position.copy(centreDir).multiplyScalar(d)
      .addScaledVector(side, (k % 2 ? 1 : -1) * PLANETS.sideOffset)
      .addScaledVector(up, ((k % 3) - 1) * 0.25);
    const base = PLANETS.radius * (0.85 + 0.3 * ((k * 37) % 10) / 10);
    const body = new THREE.Mesh(SPHERE, planetMaterial(deep, light));
    body.rotation.z = 0.3 - k * 0.15;
    const atmo = new THREE.Mesh(SPHERE, atmosphereMaterial());
    atmo.scale.setScalar(1.14);
    g.add(body, atmo);
    group.add(g);
    planets.push({ g, body, base });
  }
  return {
    group,
    positions: planets.map((p) => p.g.position),
    // appear 0–1: planets grow in at the start of Scene 4 (hidden before, so they don't sit in the Teapot)
    update(t, appear) {
      group.visible = appear > 0.001;
      if (!group.visible) return;
      planets.forEach((p, k) => {
        p.body.rotation.y = t * PLANETS.spin * (1 + k * 0.3);
        p.g.scale.setScalar(p.base * appear);
      });
    },
  };
}
