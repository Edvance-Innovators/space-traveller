import * as THREE from 'three';
import { Renderer } from '@/core/Renderer.js';
import { SceneManager } from '@/core/SceneManager.js';
import { CameraController } from '@/core/CameraController.js';
import { InputManager } from '@/core/InputManager.js';
import { AstroClock } from '@/core/Clock.js';
import { HUD } from '@/ui/HUD.js';
import { InfoPanel } from '@/ui/InfoPanel.js';
import { mountTimeControls } from '@/ui/TimeControls.js';
import { VESSELS } from '@/config/vessels.js';
import { SETTINGS } from '@/config/settings.js';
import { VesselManager } from '@/vessel/VesselManager.js';
import { CosmicModel } from '@/cosmos/CosmicModel.js';
import { StarfieldRenderer } from '@/rendering/StarfieldRenderer.js';
import { FloatingOrigin } from '@/rendering/FloatingOrigin.js';
import { createPlanet } from '@/rendering/PlanetFactory.js';
import {
  generateProceduralStarfield,
  generateProceduralGalaxy
} from '@/cosmos/ProceduralGenerator.js';
import { bus } from '@/core/EventBus.js';
import { ScaleManager } from '@/rendering/ScaleManager.js';
import { LODManager } from '@/rendering/LODManager.js';
const lodMgr = new LODManager();
const scaleMgr = new ScaleManager();

const canvas = document.getElementById('viewport');
const uiRoot = document.getElementById('ui-root');

const renderer = new Renderer(canvas);
const sceneMgr = new SceneManager();
const cameraCtrl = new CameraController(sceneMgr.camera);
const input = new InputManager(canvas);
const clock = new AstroClock();
const floatingOrigin = new FloatingOrigin(sceneMgr);

// --- Debug hooks (exposed on window for browser-console inspection) ---
window.__clock = clock;
window.__scene = sceneMgr.scene;
window.__camera = sceneMgr.camera;
window.__cameraCtrl = cameraCtrl;
window.__scale = scaleMgr;
window.__lod = lodMgr;

new HUD(uiRoot);
new InfoPanel(uiRoot);
mountTimeControls(uiRoot, clock);

// --- Lighting: Sun light at origin + faint ambient ---
const sunLight = new THREE.PointLight(0xffffff, 50000, 0, 0);
sunLight.position.set(0, 0, 0);
sceneMgr.scene.add(sunLight);
sceneMgr.scene.add(new THREE.AmbientLight(0x222222));

// --- Sun mesh at origin ---
const sun = createPlanet({ radius: 15, color: 0xffee88, name: 'sun' });
sun.material.emissive = new THREE.Color(0xffee88);
sun.material.emissiveIntensity = 2;
sceneMgr.scene.add(sun);

const vesselMgr = new VesselManager(input);
vesselMgr.load(VESSELS);
cameraCtrl.target = vesselMgr.active.object;

const cosmic = new CosmicModel(clock);
window.__cosmic = cosmic;

cosmic.init().then(() => {
  sceneMgr.scene.add(new StarfieldRenderer(cosmic.stars).build());
}).catch((err) => {
  console.warn('Star catalog failed, using procedural fallback:', err);
  sceneMgr.scene.add(generateProceduralStarfield());
});

// Procedural background + simulated galaxy (provenance: simulated)
sceneMgr.scene.add(generateProceduralStarfield(5000, 1e5));
sceneMgr.scene.add(generateProceduralGalaxy({ radius: 8e5, count: 5000 }));

// --- Planets driven by the Kepler ephemeris ---
const planetNames = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const planetRadii = {
  mercury: 3, venus: 5, earth: 5, mars: 4,
  jupiter: 15, saturn: 13, uranus: 10, neptune: 10
};
const planets = {};
planetNames.forEach((name) => {
  const mesh = createPlanet({ radius: planetRadii[name], name });
  planets[name] = mesh;
  sceneMgr.scene.add(mesh);
});
window.__planets = planets;

// --- Scale: 1 AU = 200 scene units so orbital motion is visible ---
const AU = 200;
// Planet textures
const planetTextures = {
  earth: '/textures/planets/earth.jpg',
  mars: '/textures/planets/mars.jpg',
  jupiter: '/textures/planets/jupiter.jpg',
  saturn: '/textures/planets/saturn.jpg'
};
const planetColors = {
  mercury: 0xaaaaaa, venus: 0xffcc88, earth: 0x3388ff, mars: 0xcc5533,
  jupiter: 0xddaa77, saturn: 0xeedd99, uranus: 0x88ddee, neptune: 0x3366cc
};

planetNames.forEach((name) => {
  const mesh = createPlanet({
    radius: planetRadii[name],
    name,
    color: planetColors[name],
    textureUrl: planetTextures[name] || null
  });
  planets[name] = mesh;
  sceneMgr.scene.add(mesh);
});

// --- Camera view toggle (V key): chase ↔ system ---
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyV') {
    const next = cameraCtrl.mode === 'system' ? 'chase' : 'system';
    cameraCtrl.setMode(next);
    console.log('camera mode:', next);
  }
});

let last = performance.now();
let frameCount = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  // in frame():
  scaleMgr.update(sceneMgr.camera.position);
  clock.tick(dt);
  vesselMgr.update(dt);
  cameraCtrl.update(dt);
  floatingOrigin.update(vesselMgr.active.position);

  // Update planet positions from ephemeris (AU → scene units)
  for (const name of planetNames) {
    const p = cosmic.ephemeris.planetPosition(name);
    planets[name].position.set(p.x * AU, p.y * AU, p.z * AU);
  }

  // Periodic debug log (~1 per second at 60 fps)
  frameCount++;
  if (frameCount % 60 === 0) {
    const e = planets.earth.position;
    console.log(
      `[frame ${frameCount}] speed=${clock.speed} earth=(${e.x.toFixed(1)}, ${e.y.toFixed(1)}, ${e.z.toFixed(1)})`
    );
  }

  renderer.render(sceneMgr.scene, sceneMgr.camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener('resize', () => {
  sceneMgr.camera.aspect = window.innerWidth / window.innerHeight;
  sceneMgr.camera.updateProjectionMatrix();
  renderer.resize();
});
// --- Camera view + speed keyboard controls ---
window.addEventListener('keydown', (e) => {
  switch (e.code) {
    case 'Digit1': cameraCtrl.setMode('chase');  console.log('view: chase');  break;
    case 'Digit2': cameraCtrl.setMode('system'); console.log('view: system'); break;
    case 'Digit3': cameraCtrl.setMode('top');    console.log('view: top');    break;
    case 'Digit4': cameraCtrl.setMode('free');   console.log('view: free');   break;
    case 'Digit5':
      cameraCtrl.setTarget(planets.earth);
      cameraCtrl.setMode('target');
      console.log('view: target Earth');
      break;
    case 'KeyT': {
      // Cycle planet target while in target mode
      const names = planetNames;
      const idx = names.indexOf(cameraCtrl.target?.name);
      const nextName = names[(idx + 1) % names.length];
      cameraCtrl.setTarget(planets[nextName]);
      cameraCtrl.setMode('target');
      console.log('target:', nextName);
      break;
    }
    case 'Equal':
    case 'NumpadAdd':
      clock.setSpeed(clock.speed * 2);
      bus.emit('time:speed', clock.speed);
      break;
    case 'Minus':
    case 'NumpadSubtract':
      clock.setSpeed(clock.speed / 2);
      bus.emit('time:speed', clock.speed);
      break;
    case 'Digit0':
      clock.setSpeed(1);
      bus.emit('time:speed', 1);
      break;

  }
});
