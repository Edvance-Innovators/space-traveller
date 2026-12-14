import { writeFileSync, mkdirSync } from 'fs';
import { dirname } from 'path';

const files = {

'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Space Traveller</title>
  <link rel="stylesheet" href="/src/ui/styles.css" />
</head>
<body>
  <div id="app">
    <canvas id="viewport"></canvas>
    <div id="ui-root"></div>
  </div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>`,

'.gitignore': `node_modules/
dist/
.env
.env.local
*.log
.DS_Store
.vscode/
.idea/
coverage/`,

'.env.example': `VITE_NASA_API_KEY=your_key_here
VITE_SIMBAD_ENDPOINT=https://simbad.u-strasbg.fr/simbad/sim-tap`,

'README.md': `# Space Traveller

Educational 3D cosmos simulation: real astronomical data mixed with simulated content.

Stack: Three.js + Vite.

## Setup
1. npm install
2. Copy .env.example -> .env, add NASA API key
3. npm run dev`,

'public/data/stars.json': `[
  { "id": "sirius",    "name": "Sirius",           "ra": 101.287, "dec": -16.716, "distanceLy": 8.6,   "mag": -1.46 },
  { "id": "vega",      "name": "Vega",             "ra": 279.234, "dec": 38.784,  "distanceLy": 25.0,  "mag": 0.03 },
  { "id": "betelgeuse","name": "Betelgeuse",       "ra": 88.793,  "dec": 7.407,   "distanceLy": 642.0, "mag": 0.42 },
  { "id": "proxima",   "name": "Proxima Centauri", "ra": 217.429, "dec": -62.679, "distanceLy": 4.24,  "mag": 11.13 },
  { "id": "polaris",   "name": "Polaris",          "ra": 37.954,  "dec": 89.264,  "distanceLy": 433.0, "mag": 1.98 }
]`,

'src/config/settings.js': `export const SETTINGS = {
  units: { sceneUnitPerAU: 1.0, sceneUnitPerLightYear: 63241.077, kmPerAU: 149597870.7, lyPerParsec: 3.26156 },
  render: { fov: 60, near: 0.001, far: 1e9, logarithmicDepthBuffer: true },
  precision: { originShiftThreshold: 1e4, maxSafeDistance: 1e6 },
  time: { defaultSpeed: 1, maxSpeed: 1e7, minSpeed: -1e7 },
  data: { provenance: { REAL: 'real', SIMULATED: 'simulated', INTERPOLATED: 'interpolated' } }
};`,

'src/config/vessels.js': `export const VESSELS = [
  { id: 'explorer', name: 'Explorer Class', capabilities: { telescopeRange: 1e6, probeCapacity: 4, terraformPower: 0, timeMachineRange: 0, maxSpeed: 1e5 }, flightModes: ['free','orbital','warp'] },
  { id: 'terraformer', name: 'Terraformer Class', capabilities: { telescopeRange: 5e5, probeCapacity: 2, terraformPower: 100, timeMachineRange: 0, maxSpeed: 5e4 }, flightModes: ['free','orbital'] },
  { id: 'chronos', name: 'Chronos Class', capabilities: { telescopeRange: 2e5, probeCapacity: 1, terraformPower: 0, timeMachineRange: 1e4, maxSpeed: 2e5 }, flightModes: ['free','warp'] }
];`,

'src/config/equipment.js': `export const EQUIPMENT = {
  telescope:   { id: 'telescope',   label: 'Telescope',        key: 'T' },
  timeMachine: { id: 'timeMachine', label: 'Time Machine',     key: 'M' },
  terraform:   { id: 'terraform',   label: 'Terraform Machine',key: 'F' },
  probe:       { id: 'probe',       label: 'Probe',            key: 'P' },
  scanner:     { id: 'scanner',     label: 'Scanner',          key: 'S' }
};`,

'src/core/EventBus.js': `export class EventBus {
  constructor() { this.listeners = new Map(); }
  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(fn);
    return () => this.off(event, fn);
  }
  off(event, fn) { this.listeners.get(event)?.delete(fn); }
  emit(event, payload) { this.listeners.get(event)?.forEach(fn => fn(payload)); }
}
export const bus = new EventBus();`,

'src/core/Clock.js': `import { SETTINGS } from '@/config/settings.js';
import { bus } from './EventBus.js';

export class AstroClock {
  constructor(startDate = new Date()) {
    this.baseMs = startDate.getTime();
    this.elapsedSimMs = 0;
    this.speed = SETTINGS.time.defaultSpeed;
    this.paused = false;
  }
  tick(dtRealSeconds) {
    if (this.paused) return;
    this.elapsedSimMs += dtRealSeconds * 1000 * this.speed;
    bus.emit('time:changed', this.now());
  }
  now() { return new Date(this.baseMs + this.elapsedSimMs); }
  julianDate() { return this.now().getTime() / 86400000 + 2440587.5; }
  setSpeed(s) { this.speed = Math.max(SETTINGS.time.minSpeed, Math.min(SETTINGS.time.maxSpeed, s)); }
  pause() { this.paused = true; }
  resume() { this.paused = false; }
  jumpTo(date) { this.baseMs = date.getTime(); this.elapsedSimMs = 0; }
  rewind(ms) { this.elapsedSimMs -= ms; }
}`,

'src/core/Renderer.js': `import * as THREE from 'three';
import { SETTINGS } from '@/config/settings.js';

export class Renderer {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, logarithmicDepthBuffer: SETTINGS.render.logarithmicDepthBuffer
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
  }
  resize() { this.renderer.setSize(window.innerWidth, window.innerHeight); }
  render(scene, camera) { this.renderer.render(scene, camera); }
}`,

'src/core/SceneManager.js': `import * as THREE from 'three';
import { SETTINGS } from '@/config/settings.js';

export class SceneManager {
  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000005);
    this.camera = new THREE.PerspectiveCamera(
      SETTINGS.render.fov,
      window.innerWidth / window.innerHeight,
      SETTINGS.render.near,
      SETTINGS.render.far
    );
    this.camera.position.set(0, 0, 10);
    this.origin = new THREE.Vector3(0, 0, 0);
  }
  worldToScene(pos) { return pos.clone().sub(this.origin); }
  sceneToWorld(pos) { return pos.clone().add(this.origin); }
  shiftOrigin(newOrigin) {
    const delta = newOrigin.clone().sub(this.origin);
    this.origin.copy(newOrigin);
    this.scene.children.forEach(child => {
      if (child.userData.worldSpace) child.position.sub(delta);
    });
  }
}`,

'src/core/CameraController.js': `import * as THREE from 'three';
import { bus } from './EventBus.js';

export class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.mode = 'chase';
    this.target = null;
    this.yaw = 0; this.pitch = 0; this.zoom = 1;
  }
  update(dt) {
    if (this.mode === 'chase' && this.target) {
      const offset = new THREE.Vector3(0, 2, -8).applyQuaternion(this.target.quaternion);
      this.camera.position.copy(this.target.position).add(offset);
      this.camera.lookAt(this.target.position);
    }
  }
  setMode(mode) { this.mode = mode; bus.emit('camera:mode', mode); }
}`,

'src/core/InputManager.js': `export class InputManager {
  constructor(domElement) {
    this.keys = new Set();
    this.dom = domElement;
    this._bind();
  }
  _bind() {
    window.addEventListener('keydown', e => this.keys.add(e.code));
    window.addEventListener('keyup', e => this.keys.delete(e.code));
  }
  isDown(code) { return this.keys.has(code); }
  axis() {
    return {
      x: (this.isDown('KeyD') ? 1 : 0) - (this.isDown('KeyA') ? 1 : 0),
      y: (this.isDown('Space') ? 1 : 0) - (this.isDown('KeyC') ? 1 : 0),
      z: (this.isDown('KeyW') ? 1 : 0) - (this.isDown('KeyS') ? 1 : 0)
    };
  }
}`,

'src/cosmos/DataProvenance.js': `import { SETTINGS } from '@/config/settings.js';

export const Provenance = SETTINGS.data.provenance;

export function tag(entity, provenance, source = null) {
  entity.userData = entity.userData || {};
  entity.userData.provenance = provenance;
  entity.userData.source = source;
  return entity;
}`,

'src/cosmos/CoordinateSystem.js': `import * as THREE from 'three';
import { SETTINGS } from '@/config/settings.js';

export function equatorialToCartesian(raDeg, decDeg, distanceLy) {
  const ra = THREE.MathUtils.degToRad(raDeg);
  const dec = THREE.MathUtils.degToRad(decDeg);
  const d = distanceLy * SETTINGS.units.sceneUnitPerLightYear;
  return new THREE.Vector3(
    d * Math.cos(dec) * Math.cos(ra),
    d * Math.cos(dec) * Math.sin(ra),
    d * Math.sin(dec)
  );
}

export function galacticToCartesian(lDeg, bDeg, distanceLy) {
  const l = THREE.MathUtils.degToRad(lDeg);
  const b = THREE.MathUtils.degToRad(bDeg);
  const d = distanceLy * SETTINGS.units.sceneUnitPerLightYear;
  return new THREE.Vector3(
    d * Math.cos(b) * Math.cos(l),
    d * Math.cos(b) * Math.sin(l),
    d * Math.sin(b)
  );
}

export const SPHERICAL = { equatorialToCartesian, galacticToCartesian };`,

'src/cosmos/StarCatalog.js': `import { equatorialToCartesian } from './CoordinateSystem.js';

export class StarCatalog {
  constructor() { this.stars = new Map(); }
  async load(url) {
    const res = await fetch(url);
    const data = await res.json();
    data.forEach(s => this.stars.set(s.id, s));
    return this;
  }
  get(id) { return this.stars.get(id); }
  all() { return [...this.stars.values()]; }
  toScenePosition(star) {
    return equatorialToCartesian(star.ra, star.dec, star.distanceLy ?? 0);
  }
}`,

'src/cosmos/Ephemeris.js': `export class Ephemeris {
  constructor(clock) { this.clock = clock; }
  planetPosition(name) { void name; return { x: 0, y: 0, z: 0 }; }
}`,

'src/cosmos/ProceduralGenerator.js': `import * as THREE from 'three';
import { Provenance, tag } from './DataProvenance.js';

export function generateProceduralStarfield(count = 10000, radius = 1e6) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) positions[i] = (Math.random() - 0.5) * radius;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 1, sizeAttenuation: false });
  const points = new THREE.Points(geo, mat);
  points.userData.worldSpace = true;
  return tag(points, Provenance.SIMULATED, 'procedural');
}`,

'src/cosmos/CosmicModel.js': `import { StarCatalog } from './StarCatalog.js';
import { Ephemeris } from './Ephemeris.js';

export class CosmicModel {
  constructor(clock) {
    this.clock = clock;
    this.stars = new StarCatalog();
    this.ephemeris = new Ephemeris(clock);
  }
  async init() {
    await this.stars.load('/data/stars.json');
    return this;
  }
  query(raDeg, decDeg, radiusLy) {
    return this.stars.all().filter(s => {
      const d = Math.hypot(s.ra - raDeg, s.dec - decDeg);
      return d < radiusLy;
    });
  }
}`,

'src/rendering/FloatingOrigin.js': `import { SETTINGS } from '@/config/settings.js';

export class FloatingOrigin {
  constructor(sceneManager) { this.sm = sceneManager; }
  update(targetPosition) {
    const dist = targetPosition.distanceTo(this.sm.origin);
    if (dist > SETTINGS.precision.originShiftThreshold) {
      this.sm.shiftOrigin(targetPosition.clone());
    }
  }
}`,

'src/rendering/ScaleManager.js': `import { SETTINGS } from '@/config/settings.js';

export class ScaleManager {
  constructor() { this.currentScale = 1; }
  classify(distanceSceneUnits) {
    const ly = distanceSceneUnits / SETTINGS.units.sceneUnitPerLightYear;
    if (ly < 0.01) return 'solar-system';
    if (ly < 100) return 'stellar-neighborhood';
    if (ly < 100000) return 'galactic';
    return 'intergalactic';
  }
}`,

'src/rendering/LODManager.js': `export class LODManager {
  constructor() { this.lods = []; }
  register(object3D, distances) { this.lods.push({ object3D, distances }); }
  update(cameraPosition) {
    for (const { object3D } of this.lods) {
      void cameraPosition.distanceTo(object3D.position);
    }
  }
}`,

'src/rendering/StarfieldRenderer.js': `import * as THREE from 'three';
import { equatorialToCartesian } from '@/cosmos/CoordinateSystem.js';
import { Provenance, tag } from '@/cosmos/DataProvenance.js';

export class StarfieldRenderer {
  constructor(catalog) { this.catalog = catalog; }
  build() {
    const group = new THREE.Group();
    group.userData.worldSpace = true;
    const positions = [];
    const colors = [];
    for (const star of this.catalog.all()) {
      const p = equatorialToCartesian(star.ra, star.dec, star.distanceLy ?? 1000);
      positions.push(p.x, p.y, p.z);
      colors.push(1, 1, 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ vertexColors: true, size: 2, sizeAttenuation: false });
    group.add(new THREE.Points(geo, mat));
    return tag(group, Provenance.REAL, 'star-catalog');
  }
}`,

'src/rendering/PlanetFactory.js': `import * as THREE from 'three';
import { Provenance, tag } from '@/cosmos/DataProvenance.js';

export function createPlanet({ radius = 1, color = 0x4488ff, name = 'planet' } = {}) {
  const geo = new THREE.SphereGeometry(radius, 64, 64);
  const mat = new THREE.MeshStandardMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.userData.worldSpace = true;
  return tag(mesh, Provenance.SIMULATED, 'procedural-planet');
}`,

'src/rendering/NebulaFactory.js': `import * as THREE from 'three';
import { Provenance, tag } from '@/cosmos/DataProvenance.js';

export function createNebula({ radius = 10, color = 0xff44aa } = {}) {
  const geo = new THREE.SphereGeometry(radius, 32, 32);
  const mat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.15, depthWrite: false, side: THREE.BackSide
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.worldSpace = true;
  return tag(mesh, Provenance.SIMULATED, 'procedural-nebula');
}`,

'src/vessel/Vessel.js': `import * as THREE from 'three';

export class Vessel {
  constructor(config) {
    this.config = config;
    this.object = new THREE.Group();
    this.object.userData.worldSpace = true;
    this.velocity = new THREE.Vector3();
    this.capabilities = config.capabilities;
    this.flightMode = 'free';
  }
  get position() { return this.object.position; }
  set position(v) { this.object.position.copy(v); }
}`,

'src/vessel/FlightController.js': `import * as THREE from 'three';
import { bus } from '@/core/EventBus.js';

export class FlightController {
  constructor(vessel, input) {
    this.vessel = vessel;
    this.input = input;
  }
  update(dt) {
    const axis = this.input.axis();
    const speed = this.vessel.capabilities.maxSpeed * dt;
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.vessel.object.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.vessel.object.quaternion);
    this.vessel.object.position
      .addScaledVector(forward, axis.z * speed)
      .addScaledVector(right, axis.x * speed);
    bus.emit('vessel:moved', this.vessel.position);
  }
}`,

'src/vessel/VesselManager.js': `import { Vessel } from './Vessel.js';
import { FlightController } from './FlightController.js';
import { bus } from '@/core/EventBus.js';

export class VesselManager {
  constructor(input) {
    this.vessels = new Map();
    this.input = input;
    this.activeId = null;
  }
  load(configs) {
    configs.forEach(cfg => {
      const v = new Vessel(cfg);
      v.controller = new FlightController(v, this.input);
      this.vessels.set(cfg.id, v);
    });
    this.setActive(configs[0].id);
  }
  setActive(id) {
    this.activeId = id;
    bus.emit('vessel:active', this.vessels.get(id));
  }
  get active() { return this.vessels.get(this.activeId); }
  update(dt) { this.active?.controller.update(dt); }
}`,

'src/ui/HUD.js': `import { bus } from '@/core/EventBus.js';

export class HUD {
  constructor(root) {
    this.root = root;
    this.el = document.createElement('div');
    this.el.className = 'hud';
    this.el.innerHTML = '<div class="hud-coords">---</div><div class="hud-time">---</div><div class="hud-vessel">---</div>';
    root.appendChild(this.el);
    bus.on('vessel:moved', p => {
      this.el.querySelector('.hud-coords').textContent =
        'X:' + p.x.toFixed(2) + ' Y:' + p.y.toFixed(2) + ' Z:' + p.z.toFixed(2);
    });
    bus.on('time:changed', d => {
      this.el.querySelector('.hud-time').textContent = d.toISOString().slice(0, 19);
    });
    bus.on('vessel:active', v => {
      this.el.querySelector('.hud-vessel').textContent = v.config.name;
    });
  }
}`,

'src/ui/TimeControls.js': `export function mountTimeControls(root, clock) {
  const el = document.createElement('div');
  el.className = 'time-controls';
  el.innerHTML = '<button data-act="rewind">RW</button><button data-act="pause">P</button><button data-act="play">GO</button><button data-act="ff">FF</button><span class="speed">1x</span>';
  root.appendChild(el);
  el.addEventListener('click', e => {
    const act = e.target.dataset.act;
    if (act === 'rewind') clock.rewind(365.25 * 24 * 3600 * 1000);
    if (act === 'pause') clock.pause();
    if (act === 'play') clock.resume();
    if (act === 'ff') clock.setSpeed(clock.speed * 10);
    el.querySelector('.speed').textContent = clock.speed + 'x';
  });
}`,

'src/ui/styles.css': `* { box-sizing: border-box; margin: 0; padding: 0; }
html, body, #app { width: 100%; height: 100%; overflow: hidden; background: #000; }
#viewport { display: block; width: 100%; height: 100%; }
#ui-root { position: absolute; inset: 0; pointer-events: none; font-family: monospace; color: #fff; }
#ui-root > * { pointer-events: auto; }
.hud { position: absolute; top: 1rem; left: 1rem; font-size: 0.85rem; line-height: 1.4; }
.hud > div { margin-bottom: 0.25rem; }
.time-controls { position: absolute; bottom: 1rem; left: 50%; transform: translateX(-50%); display: flex; gap: 0.5rem; }
.time-controls button { background: rgba(255,255,255,0.1); color: #fff; border: 1px solid #444; padding: 0.4rem 0.8rem; cursor: pointer; }
.provenance-badge { display: inline-block; padding: 0.1rem 0.4rem; border-radius: 2px; font-size: 0.75rem; }`,

'src/main.js': `import { Renderer } from '@/core/Renderer.js';
import { SceneManager } from '@/core/SceneManager.js';
import { CameraController } from '@/core/CameraController.js';
import { InputManager } from '@/core/InputManager.js';
import { AstroClock } from '@/core/Clock.js';
import { HUD } from '@/ui/HUD.js';
import { mountTimeControls } from '@/ui/TimeControls.js';
import { VESSELS } from '@/config/vessels.js';
import { VesselManager } from '@/vessel/VesselManager.js';
import { CosmicModel } from '@/cosmos/CosmicModel.js';
import { StarfieldRenderer } from '@/rendering/StarfieldRenderer.js';
import { FloatingOrigin } from '@/rendering/FloatingOrigin.js';
import { generateProceduralStarfield } from '@/cosmos/ProceduralGenerator.js';

const canvas = document.getElementById('viewport');
const uiRoot = document.getElementById('ui-root');

const renderer = new Renderer(canvas);
const sceneMgr = new SceneManager();
const cameraCtrl = new CameraController(sceneMgr.camera);
const input = new InputManager(canvas);
const clock = new AstroClock();
const floatingOrigin = new FloatingOrigin(sceneMgr);

new HUD(uiRoot);
mountTimeControls(uiRoot, clock);

const vesselMgr = new VesselManager(input);
vesselMgr.load(VESSELS);
cameraCtrl.target = vesselMgr.active.object;

const cosmic = new CosmicModel(clock);
cosmic.init().then(() => {
  sceneMgr.scene.add(new StarfieldRenderer(cosmic.stars).build());
}).catch(() => {
  sceneMgr.scene.add(generateProceduralStarfield());
});

sceneMgr.scene.add(generateProceduralStarfield(5000, 1e5));

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  clock.tick(dt);
  vesselMgr.update(dt);
  cameraCtrl.update(dt);
  floatingOrigin.update(vesselMgr.active.position);
  renderer.render(sceneMgr.scene, sceneMgr.camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener('resize', () => {
  sceneMgr.camera.aspect = window.innerWidth / window.innerHeight;
  sceneMgr.camera.updateProjectionMatrix();
  renderer.resize();
});`

};

let count = 0;
for (const [path, content] of Object.entries(files)) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, 'utf8');
  console.log('Wrote', path);
  count++;
}
console.log('Done. Wrote ' + count + ' files.');
