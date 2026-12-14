import * as THREE from 'three';
import { Provenance, tag } from '@/cosmos/DataProvenance.js';

export function createPlanet({ radius = 1, color = 0x4488ff, name = 'planet' } = {}) {
  const geo = new THREE.SphereGeometry(radius, 64, 64);
  const mat = new THREE.MeshStandardMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.userData.worldSpace = true;
  return tag(mesh, Provenance.SIMULATED, 'procedural-planet');
}