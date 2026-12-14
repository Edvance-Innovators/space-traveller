import * as THREE from 'three';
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
}