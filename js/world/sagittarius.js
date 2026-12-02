// Sagittarius: Epsilon's opening glow, the 8 close-up stars (with Epsilon and Ascella specials)
// and the Teapot lines. (Clicking and the hidden star arrive in stage 4.)
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { createStarMaterial, createCorona } from './starShader.js';

// ── Tunables ─────────────────────────────────────────────
export const EPS = {
  color: '#CFE6FF',
  size: 230,        // px of the opening glow sprite
  rays: 1.0,        // light-ray strength in the opening
};
export const CLOSE = {
  showWithin: 4,    // parsecs: close-up spheres fade in nearer than this
  fullWithin: 1.5,
  ascellaSpin: 0.5, // radians/second (sped up so the orbit is visible)
  companionSpin: 0.12,
  diskTilt: 0.42,   // radians: Epsilon's disk seen at a gentle angle
};
export const LINES = {
  color: '#FFFFFF',
  width: 2.2,       // px
  gap: 0.07,        // share of each line left empty near the stars
};
// ─────────────────────────────────────────────────────────

export function createEpsilonGlow(position) {
  const uniforms = {
    uIntensity: { value: 0 },
    uRays: { value: EPS.rays },
    uSize: { value: EPS.size },
    uPixelRatio: { value: 1 },
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(EPS.color) },
  };
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position.toArray(), 3));
  const glow = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uSize, uPixelRatio;
      void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize * uPixelRatio; }`,
    fragmentShader: /* glsl */`
      uniform float uIntensity, uRays, uTime; uniform vec3 uColor;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float r = length(p);
        float core = exp(-r * r * 1400.0) * 2.5;
        float glow = exp(-r * r * 60.0) * 0.55 + exp(-r * 7.0) * 0.10;
        float ray = (exp(-abs(p.x) * 180.0) + exp(-abs(p.y) * 180.0)) * exp(-r * 3.2) * 0.45;
        vec2 q = mat2(0.7071, 0.7071, -0.7071, 0.7071) * p;
        ray += (exp(-abs(q.x) * 260.0) + exp(-abs(q.y) * 260.0)) * exp(-r * 6.5) * 0.16;
        float tw = 1.0 + 0.05 * sin(uTime * 1.7) + 0.035 * sin(uTime * 2.9 + 1.0);
        vec3 c = uColor * (glow + ray * uRays) + vec3(core);
        gl_FragColor = vec4(c * uIntensity * tw * smoothstep(1.0, 0.75, r), 1.0);
      }`,
  }));
  glow.frustumCulled = false;
  glow.renderOrder = 2;
  return { glow, uniforms };
}

const SPHERE = new THREE.SphereGeometry(1, 64, 48);

function makeStar(color, radius, granulation, pole = 0) {
  const mat = createStarMaterial({ color, granulation, pole });
  const mesh = new THREE.Mesh(SPHERE, mat);
  mesh.scale.setScalar(radius);
  const corona = createCorona(color, radius);
  return { mesh, corona, mats: [mat, corona.material] };
}

function epsilonDisk(r) {
  const geo = new THREE.RingGeometry(r * 1.35, r * 5.2, 160, 1);
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uR: { value: r }, uIntensity: { value: 1 }, uTime: { value: 0 } },
    vertexShader: /* glsl */`
      varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uR, uIntensity, uTime; varying vec2 vP;
      void main() {
        float x = length(vP) / uR;
        float a = atan(vP.y, vP.x);
        float I = smoothstep(1.35, 1.9, x) * exp(-(x - 1.9) * 0.55) * smoothstep(5.2, 4.2, x);
        I *= 0.75 + 0.25 * sin(x * 9.0 - uTime * 0.4) + 0.1 * sin(a * 3.0 + uTime * 0.2);
        gl_FragColor = vec4(vec3(0.62, 0.80, 1.0) * I * 0.55 * uIntensity, 1.0);
      }`,
  });
  const disk = new THREE.Mesh(geo, mat);
  disk.rotation.x = -Math.PI / 2;  // lie in the star's equator
  return disk;
}

// The 8 close-up stars + the Teapot lines.
export function createTeapot(teapotPos, sgr) {
  const group = new THREE.Group();
  const coronas = [];
  const all = [];  // { centre, group, mats }

  for (const s of sgr.stars) {
    const r = s.radius * sgr.scale;
    const g = new THREE.Group();
    g.position.copy(teapotPos[s.id]);
    const entry = { centre: g.position, group: g, mats: [], spin: null };

    if (s.key === 'ascella') {
      // Two white stars orbiting each other
      const pair = new THREE.Group();
      pair.rotation.set(0.5, 0, 0.3);
      for (const [k, size] of [[1, 1], [-1, 0.85]]) {
        const st = makeStar(s.color, r * size, s.granulation);
        st.mesh.position.x = st.corona.position.x = k * r * 1.9;
        pair.add(st.mesh, st.corona);
        coronas.push(st.corona);
        entry.mats.push(...st.mats);
      }
      g.add(pair);
      entry.spin = (t) => { pair.rotation.y = t * CLOSE.ascellaSpin; };
    } else if (s.key === 'epsilon') {
      // Flattened from spinning fast, brighter and bluer poles, a gas disk, and a small companion
      const tilt = new THREE.Group();
      tilt.rotation.set(CLOSE.diskTilt, 0, 0.25);
      const st = makeStar(s.color, r, s.granulation, 1);
      st.mesh.scale.set(r * 1.18, r * 0.86, r * 1.18);
      const disk = epsilonDisk(r);
      const comp = makeStar('#FFE7C4', r * 0.22, 0.5);
      tilt.add(st.mesh, disk, comp.mesh, comp.corona);
      g.add(tilt, st.corona);
      coronas.push(st.corona, comp.corona);
      entry.mats.push(...st.mats, disk.material, ...comp.mats);
      entry.spin = (t) => {
        const a = t * CLOSE.companionSpin;
        comp.mesh.position.set(Math.cos(a) * r * 3.6, 0, Math.sin(a) * r * 3.6);
        comp.corona.position.copy(comp.mesh.position);
      };
    } else {
      const st = makeStar(s.color, r, s.granulation);
      g.add(st.mesh, st.corona);
      coronas.push(st.corona);
      entry.mats.push(...st.mats);
    }
    group.add(g);
    all.push(entry);
  }

  // Teapot lines (drawn in sequence at the zoom-out)
  const lineGeo = new LineSegmentsGeometry();
  const lineMat = new LineMaterial({
    color: LINES.color,
    linewidth: LINES.width,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  lineMat.resolution.set(innerWidth, innerHeight);
  addEventListener('resize', () => lineMat.resolution.set(innerWidth, innerHeight));
  const lines = new LineSegments2(lineGeo, lineMat);
  lines.frustumCulled = false;
  lines.visible = false;
  group.add(lines);
  const segs = sgr.lines.map(([a, b]) => {
    const A = teapotPos[a], B = teapotPos[b];
    return [A.clone().lerp(B, LINES.gap), A.clone().lerp(B, 1 - LINES.gap)];
  });
  const linePos = new Float32Array(segs.length * 6);
  const tmp = new THREE.Vector3();
  const q = new THREE.Quaternion();
  let lastDraw = -1;

  return {
    group,
    update(camera, t) {
      for (const e of all) {
        const d = camera.position.distanceTo(e.centre);
        const k = THREE.MathUtils.smoothstep(d, CLOSE.fullWithin, CLOSE.showWithin);
        const fade = 1 - k;  // 1 near, 0 far
        e.group.visible = fade > 0.001;
        if (!e.group.visible) continue;
        for (const m of e.mats) {
          m.uniforms.uIntensity.value = fade;
          if (m.uniforms.uTime) m.uniforms.uTime.value = t;
        }
        if (e.spin) e.spin(t);
      }
      // Coronas always face the camera (some sit inside rotated groups)
      for (const c of coronas) {
        c.parent.getWorldQuaternion(q).invert().multiply(camera.quaternion);
        c.quaternion.copy(q);
      }
    },
    // 0 → no lines, 1 → all 11 lines drawn, one after another
    setLines(p) {
      if (p === lastDraw) return;
      lastDraw = p;
      lines.visible = p > 0;
      lineMat.opacity = Math.min(1, p * 4);
      const n = segs.length;
      segs.forEach(([A, B], i) => {
        const f = THREE.MathUtils.clamp(p * n - i, 0, 1);
        A.toArray(linePos, i * 6);
        tmp.copy(A).lerp(B, f).toArray(linePos, i * 6 + 3);
      });
      lineGeo.setPositions(linePos);
    },
  };
}
