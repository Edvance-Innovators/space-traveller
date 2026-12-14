import * as THREE from 'three';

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
}