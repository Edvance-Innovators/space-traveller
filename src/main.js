import { Renderer } from '@/core/Renderer.js';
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
});