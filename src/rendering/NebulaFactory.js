import * as THREE from 'three';
import { Provenance, tag } from '@/cosmos/DataProvenance.js';

export function createNebula({ radius = 10, color = 0xff44aa } = {}) {
  const geo = new THREE.SphereGeometry(radius, 32, 32);
  const mat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.15, depthWrite: false, side: THREE.BackSide
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.worldSpace = true;
  return tag(mesh, Provenance.SIMULATED, 'procedural-nebula');
}