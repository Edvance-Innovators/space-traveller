import * as THREE from 'three';
import { Provenance, tag } from '@/cosmos/DataProvenance.js';

export function createNebula({
  radius = 10,
  color = 0xff44aa,
  textureUrl = null,
  opacity = 0.15
} = {}) {
  const geo = new THREE.SphereGeometry(radius, 32, 32);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.BackSide
  });
  if (textureUrl) {
    const tex = new THREE.TextureLoader().load(textureUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    mat.map = tex;
    mat.color.set(0xffffff);
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.worldSpace = true;
  return tag(mesh, Provenance.SIMULATED, textureUrl ? 'texture-nebula' : 'procedural-nebula');
}
