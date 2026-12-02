// Renderer, camera, bloom, ACES tone mapping, grain + vignette, resize.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// ── Tunables ─────────────────────────────────────────────
export const LOOK = {
  background: '#050B1E',
  maxPixelRatio: 2,
  exposure: 1.0,
  bloomStrength: 0.9,
  bloomRadius: 0.1,    // low: big radius leans on the coarsest blur levels, which show as soft squares
  // weight of each blur level, finest → coarsest; the coarse ones are only a few pixels across,
  // so they're kept small to keep every glow round
  bloomLevels: [1.0, 0.85, 0.55, 0.22, 0.06],
  bloomThreshold: 0.18,
  grain: 0.035,      // film grain amount (also hides gradient banding)
  vignette: 0.38,    // darkening at the edges
};
// ─────────────────────────────────────────────────────────

const FinishShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: LOOK.grain }, uVignette: { value: LOOK.vignette } },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVignette; varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float d = distance(vUv, vec2(0.5));
      c.rgb *= 1.0 - uVignette * smoothstep(0.32, 0.85, d);
      c.rgb += (hash(vUv * 1000.0 + fract(uTime) * 100.0) - 0.5) * uGrain;
      gl_FragColor = c;
    }`,
};

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, LOOK.maxPixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = LOOK.exposure;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(LOOK.background);
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.001, 20000);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), LOOK.bloomStrength, LOOK.bloomRadius, LOOK.bloomThreshold);
  bloom.compositeMaterial.uniforms.bloomFactors.value = LOOK.bloomLevels;
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const finish = new ShaderPass(FinishShader);
  composer.addPass(finish);

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  return {
    renderer, scene, camera, composer, bloom,
    render(time) { finish.uniforms.uTime.value = time; composer.render(); },
    setPixelRatio(pr) { renderer.setPixelRatio(pr); resize(); },
  };
}
