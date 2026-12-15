import * as THREE from 'three';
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
}
export function generateProceduralGalaxy({ radius = 1e6, count = 20000, arms = 4 } = {}) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const arm = i % arms;
    const armAngle = (arm / arms) * Math.PI * 2;
    const r = Math.pow(Math.random(), 0.5) * radius;
    const angle = armAngle + (r / radius) * 4 + (Math.random() - 0.5) * 0.5;
    const jitter = (Math.random() - 0.5) * radius * 0.05;

    positions[i * 3]     = Math.cos(angle) * r + jitter;
    positions[i * 3 + 1] = (Math.random() - 0.5) * radius * 0.1;
    positions[i * 3 + 2] = Math.sin(angle) * r + jitter;

    // Warm core → cooler arms
    const t = r / radius;
    colors[i * 3]     = 1.0 - t * 0.4;
    colors[i * 3 + 1] = 0.8 - t * 0.3;
    colors[i * 3 + 2] = 0.6 - t * 0.1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    vertexColors: true, size: radius * 0.002, sizeAttenuation: true,
    transparent: true, opacity: 0.6, depthWrite: false
  });
  const points = new THREE.Points(geo, mat);
  points.userData.worldSpace = true;
  return tag(points, Provenance.SIMULATED, 'procedural-galaxy');
}
