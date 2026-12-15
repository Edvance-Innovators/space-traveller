import * as THREE from 'three';
import { bus } from './EventBus.js';

export class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.mode = 'chase';
    this.target = null;
    this.yaw = 0; this.pitch = 0; this.zoom = 1;
  }
  update(dt) {
    if (this.mode === 'system') {
      this.camera.position.set(0, 600, 600);
      this.camera.lookAt(0, 0, 0);
      return;
    }
    if (this.mode === 'chase' && this.target) {
      const offset = new THREE.Vector3(0, 2, -8).applyQuaternion(this.target.quaternion);
      this.camera.position.copy(this.target.position).add(offset);
      this.camera.lookAt(this.target.position);
    }
  }
  setMode(mode) { this.mode = mode; bus.emit('camera:mode', mode); }
}
