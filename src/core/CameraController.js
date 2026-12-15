import * as THREE from 'three';
import { bus } from './EventBus.js';

export class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.mode = 'chase';          // 'chase' | 'system' | 'top' | 'free' | 'target'
    this.target = null;           // vessel object (chase/free) or planet mesh (target)
    this.zoom = 1;                // zoom factor (0.1 .. 100)
    this.minZoom = 0.1;
    this.maxZoom = 100;
    this.orbitAngle = 0;          // for 'target' mode
    this.orbitSpeed = 0.2;        // rad/s
    this.dragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this._bindMouse();
    bus.emit('camera:mode', this.mode);
    bus.emit('camera:zoom', this.zoom);
  }

  _bindMouse() {
    const dom = this.camera.userData?.domElement || document.getElementById('viewport');
    if (!dom) return;

    dom.addEventListener('mousedown', (e) => {
      this.dragging = true;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });
    dom.addEventListener('mouseup', () => { this.dragging = false; });
    dom.addEventListener('mousemove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      if (this.mode === 'target') {
        this.orbitAngle -= dx * 0.005;
      } else if (this.mode === 'chase') {
        this.yaw -= dx * 0.005;
        this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch - dy * 0.005));
      }
    });

    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.setZoom(this.zoom * (e.deltaY > 0 ? 0.9 : 1.1));
    }, { passive: false });
  }

  setMode(mode) {
    this.mode = mode;
    bus.emit('camera:mode', mode);
  }

  setTarget(object3D) {
    this.target = object3D;
    bus.emit('camera:target', object3D?.name || null);
  }

  setZoom(z) {
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, z));
    bus.emit('camera:zoom', this.zoom);
  }

  update(dt) {
    const z = this.zoom;

    if (this.mode === 'system') {
      const d = 1200 / z;              // wider view
      this.camera.position.set(0, d, d);
      this.camera.lookAt(0, 0, 0);
      return;
    }
    if (this.mode === 'top') {
      const d = 600 / z;               // closer, straight down
      this.camera.position.set(0, d, 0.001);
      this.camera.lookAt(0, 0, 0);
      return;
    }
    if (this.mode === 'free') {
      this.orbitAngle += this.orbitSpeed * dt;
      const r = 150 / z;               // much closer, orbiting
      this.camera.position.set(
        Math.cos(this.orbitAngle) * r,
        60 / z,
        Math.sin(this.orbitAngle) * r
      );
      this.camera.lookAt(0, 0, 0);
      return;
    }
    if (this.mode === 'target' && this.target) {
      const r = (this.target.geometry?.parameters?.radius ?? 2) * 8 / z;
      this.orbitAngle += this.orbitSpeed * dt;
      this.camera.position.set(
        this.target.position.x + Math.cos(this.orbitAngle) * r,
        this.target.position.y + r * 0.4,
        this.target.position.z + Math.sin(this.orbitAngle) * r
      );
      this.camera.lookAt(this.target.position);
      return;
    }

    if (this.mode === 'chase' && this.target) {
      // Third-person chase with yaw/pitch and zoom
      const baseOffset = new THREE.Vector3(0, 2 / z, -8 / z);
      const q = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(this.pitch || 0, this.yaw || 0, 0, 'YXZ')
      );
      const offset = baseOffset.applyQuaternion(this.target.quaternion).applyQuaternion(q);
      this.camera.position.copy(this.target.position).add(offset);
      this.camera.lookAt(this.target.position);
    }
  }
}
