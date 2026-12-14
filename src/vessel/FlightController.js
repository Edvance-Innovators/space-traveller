import * as THREE from 'three';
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
}