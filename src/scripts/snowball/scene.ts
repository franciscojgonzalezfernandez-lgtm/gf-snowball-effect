import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  LineSegments,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';

/**
 * "Snowball" hero scene: a network sphere of nodes (the GF logo) that grows as
 * `progress` goes 0 → 1, with particles streaming in from the right and accreting.
 */

export type Tier = 'high' | 'low';

export interface SnowballOptions {
  canvas: HTMLCanvasElement;
  tier: Tier;
  reducedMotion: boolean;
}

export interface Snowball {
  setProgress(value: number): void;
  setPointer(x: number, y: number): void;
  dispose(): void;
  /**
   * Sphere centre and fully grown radius in CSS pixels, relative to the canvas.
   * The radius ignores scroll growth so overlays sized from it never reflow mid-scroll.
   */
  anchor(): { x: number; y: number; r: number };
  /** Debug snapshot: draw calls and a PNG of the current frame. */
  debug(): { calls: number; frame: string };
}

const PALETTE = {
  white: new Color('#f4f8ff'),
  blue: new Color('#2f7bff'),
  cyan: new Color('#22d3ee'),
};

const RADIUS = 2;

/* Small deterministic PRNG so the sphere looks the same on every visit. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Growth sweeps left → right in screen space: nodes on the left are "formed",
 * nodes on the right break apart into particles — the logo, alive. As progress
 * reaches 1 the whole sphere closes. `rnd` adds an organic, uneven edge.
 */
const revealChunk = /* glsl */ `
  uniform float uProgress;
  float revealAt(vec3 pos, float rnd) {
    vec3 rp = mat3(modelMatrix) * pos;
    float scale = length(modelMatrix[0].xyz);
    float nx = clamp(rp.x / (${RADIUS.toFixed(1)} * scale) * 0.5 + 0.5, 0.0, 1.0);
    float threshold = nx * 0.8 + rnd * 0.2;
    return smoothstep(threshold, threshold + 0.12, uProgress * 1.12);
  }
`;

const nodeVertex = /* glsl */ `
  ${revealChunk}
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uDust;
  attribute float aReveal;
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float r = revealAt(position, aReveal);

    // Unformed nodes drift off to the right as loose particles.
    vec4 wp = modelMatrix * vec4(position, 1.0);
    wp.x += (1.0 - r) * (0.5 + aReveal * 1.6);
    wp.y += (1.0 - r) * (aReveal - 0.5) * 0.9;
    vec4 mv = viewMatrix * wp;
    gl_Position = projectionMatrix * mv;

    float pulse = 1.0 + 0.12 * sin(uTime * 1.4 + aReveal * 37.0);
    gl_PointSize = uSize * aSize * mix(0.35, 1.0, r) * pulse * uPixelRatio / -mv.z;

    // Nodes on the far side of the sphere are dimmer (depth cue).
    float depth = smoothstep(-12.5, -8.0, mv.z);
    vColor = mix(uDust, aColor, r);
    vAlpha = mix(0.5, 1.0, r) * mix(0.3, 1.0, depth);
  }
`;

const nodeFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.24, 0.16, d);
    float halo = exp(-d * d * 22.0) * 0.55;
    float a = (disc + halo) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * (0.85 + disc * 0.4), a);
  }
`;

const lineVertex = /* glsl */ `
  ${revealChunk}
  attribute float aReveal;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float r = revealAt(position, aReveal);
    r *= r;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = smoothstep(-12.5, -8.0, mv.z);
    vColor = aColor;
    vAlpha = r * mix(0.12, 0.6, depth);
  }
`;

const lineFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha);
  }
`;

const dustVertex = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute vec3 aTarget;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    // Each particle travels from its start (right side) into the sphere, then loops.
    float phase = fract(uTime * (0.035 + aSeed * 0.04) + aSeed * 7.13);
    float t = phase * phase * (3.0 - 2.0 * phase);
    vec3 p = mix(position, aTarget, t);
    p.y += sin(uTime * 0.6 + aSeed * 20.0) * 0.12 * (1.0 - t);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.4 + aSeed * 0.8) * uPixelRatio / -mv.z;

    // Fade in at the start, fade out when absorbed; denser stream as the snowball grows.
    vAlpha = sin(phase * 3.14159) * mix(0.35, 0.9, uProgress);
  }
`;

const dustFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

function buildNetwork(count: number, rand: () => number) {
  const positions: Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const jitter = 1 + (rand() - 0.5) * 0.1;
    positions.push(new Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(RADIUS * jitter));
  }

  // Per-node randomness for the reveal edge (the sweep itself is computed in the shader).
  const reveal = positions.map(() => rand());

  // Formed nodes are mostly white with blue/cyan accents; loose ones turn cyan in the shader.
  const colors = positions.map(() => {
    const c = rand();
    return c < 0.62 ? PALETTE.white : c < 0.88 ? PALETTE.blue : PALETTE.cyan;
  });

  const sizes = positions.map(() => (rand() < 0.12 ? 1.7 + rand() * 0.6 : 0.7 + rand() * 0.6));

  // Connect each node to its 3 nearest neighbours.
  const pairs = new Set<string>();
  const edges: [number, number][] = [];
  positions.forEach((p, i) => {
    positions
      .map((q, j) => ({ j, d: i === j ? Infinity : p.distanceToSquared(q) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!pairs.has(key)) {
          pairs.add(key);
          edges.push([i, j]);
        }
      });
  });

  return { positions, reveal, colors, sizes, edges };
}

/** The sphere grows from MIN_SCALE (hero) to MAX_SCALE (end of the story). */
const MIN_SCALE = 0.74;
const MAX_SCALE = 0.92;

export function createSnowball({ canvas, tier, reducedMotion }: SnowballOptions): Snowball {
  const rand = mulberry32(42);
  const pixelRatio = Math.min(window.devicePixelRatio, tier === 'high' ? 2 : 1.25);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: tier === 'high', powerPreference: 'high-performance' });
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const group = new Group();
  scene.add(group);

  const net = buildNetwork(tier === 'high' ? 170 : 110, rand);

  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
  };

  // Nodes
  const nodeGeo = new BufferGeometry();
  nodeGeo.setAttribute('position', new Float32BufferAttribute(net.positions.flatMap((p) => p.toArray()), 3));
  nodeGeo.setAttribute('aColor', new Float32BufferAttribute(net.colors.flatMap((c) => c.toArray()), 3));
  nodeGeo.setAttribute('aReveal', new Float32BufferAttribute(net.reveal, 1));
  nodeGeo.setAttribute('aSize', new Float32BufferAttribute(net.sizes, 1));
  const nodeMat = new ShaderMaterial({
    uniforms: { ...uniforms, uSize: { value: 170 }, uDust: { value: PALETTE.cyan } },
    vertexShader: nodeVertex,
    fragmentShader: nodeFragment,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  // Share the same uniform objects so one update drives every material.
  Object.assign(nodeMat.uniforms, uniforms);
  group.add(new Points(nodeGeo, nodeMat));

  // Edges
  const linePos: number[] = [];
  const lineColor: number[] = [];
  const lineReveal: number[] = [];
  for (const [a, b] of net.edges) {
    for (const i of [a, b]) {
      linePos.push(...net.positions[i]!.toArray());
      lineColor.push(...PALETTE.blue.clone().lerp(net.colors[i]!, 0.4).toArray());
      lineReveal.push(net.reveal[i]!);
    }
  }
  const lineGeo = new BufferGeometry();
  lineGeo.setAttribute('position', new Float32BufferAttribute(linePos, 3));
  lineGeo.setAttribute('aColor', new Float32BufferAttribute(lineColor, 3));
  lineGeo.setAttribute('aReveal', new Float32BufferAttribute(lineReveal, 1));
  const lineMat = new ShaderMaterial({
    uniforms,
    vertexShader: lineVertex,
    fragmentShader: lineFragment,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  group.add(new LineSegments(lineGeo, lineMat));

  // Accretion dust (outside the rotating group, so it always streams from the right)
  const dustCount = tier === 'high' ? 180 : 70;
  const dustStart: number[] = [];
  const dustTarget: number[] = [];
  const dustSeed: number[] = [];
  for (let i = 0; i < dustCount; i++) {
    dustStart.push(2.6 + rand() * 3.2, (rand() - 0.5) * 3.6, (rand() - 0.5) * 2.5);
    const target = new Vector3(rand() - 0.3, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(RADIUS * 0.95);
    dustTarget.push(...target.toArray());
    dustSeed.push(rand());
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute('position', new Float32BufferAttribute(dustStart, 3));
  dustGeo.setAttribute('aTarget', new Float32BufferAttribute(dustTarget, 3));
  dustGeo.setAttribute('aSeed', new Float32BufferAttribute(dustSeed, 1));
  const dustMat = new ShaderMaterial({
    uniforms: { ...uniforms, uSize: { value: 70 }, uColor: { value: PALETTE.cyan } },
    vertexShader: dustVertex,
    fragmentShader: dustFragment,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  Object.assign(dustMat.uniforms, uniforms);
  const dust = new Points(dustGeo, dustMat);
  const stage = new Group();
  stage.add(group, dust);
  scene.add(stage);

  // Layout: sphere to the right on wide screens, centred behind the text on narrow ones.
  let wide = true;
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wide = camera.aspect > 1.05;
    camera.position.z = wide ? 10 : 14;
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  // State, smoothed every frame
  let targetProgress = 0;
  let progress = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  let running = true;
  let visible = true;
  let frame = 0;
  let last = performance.now();

  function render(now: number) {
    frame = requestAnimationFrame(render);
    if (!visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    progress += (targetProgress - progress) * (reducedMotion ? 1 : Math.min(1, dt * 4));
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);

    uniforms.uProgress.value = progress;
    if (!reducedMotion) uniforms.uTime.value += dt;

    group.rotation.y += reducedMotion ? 0 : dt * 0.09;
    stage.rotation.x = pointer.y * 0.15;
    stage.rotation.y = pointer.x * 0.25;

    const scale = MIN_SCALE + progress * (MAX_SCALE - MIN_SCALE);
    group.scale.setScalar(scale);
    stage.position.x = wide ? Math.min(2.7, 0.75 * camera.aspect + 0.95) : 0;
    stage.position.y = wide ? 0 : 1.9;

    renderer.render(scene, camera);
  }

  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    last = performance.now();
  });
  io.observe(canvas);

  frame = requestAnimationFrame(render);

  return {
    setProgress(value) {
      targetProgress = Math.min(1, Math.max(0, value));
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    anchor() {
      const v = stage.position.clone().project(camera);
      const { clientWidth: w, clientHeight: h } = canvas;
      const halfHeight = camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
      return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, r: ((RADIUS * MAX_SCALE) / halfHeight) * (h / 2) };
    },
    debug() {
      progress = targetProgress;
      uniforms.uProgress.value = progress;
      group.scale.setScalar(MIN_SCALE + progress * (MAX_SCALE - MIN_SCALE));
      renderer.render(scene, camera);
      return { calls: renderer.info.render.calls, frame: canvas.toDataURL('image/png') };
    },
    dispose() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      resizeObserver.disconnect();
      [nodeGeo, lineGeo, dustGeo, nodeMat, lineMat, dustMat].forEach((o) => o.dispose());
      renderer.dispose();
    },
  };
}
