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