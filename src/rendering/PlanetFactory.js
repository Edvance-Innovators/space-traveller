import * as THREE from 'three';
import { Provenance, tag } from '@/cosmos/DataProvenance.js';

const textureLoader = new THREE.TextureLoader();
const textureCache = new Map();

function loadTexture(url) {
  if (!url) return null;
  if (textureCache.has(url)) return textureCache.get(url);
  const tex = textureLoader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(url, tex);
  return tex;
}

export function createPlanet({
  radius = 1,
  color = 0x4488ff,
  name = 'planet',
  textureUrl = null,
  emissive = null
} = {}) {
  const geo = new THREE.SphereGeometry(radius, 64, 64);
  const tex = loadTexture(textureUrl);
  const mat = new THREE.MeshStandardMaterial({
    color: tex ? 0xffffff : color,
    map: tex,
    roughness: 0.9,
    metalness: 0.0
  });
  if (emissive) {
    mat.emissive = new THREE.Color(emissive);
    mat.emissiveIntensity = 2;
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.userData.worldSpace = true;
  mesh.userData.radius = radius;
  return tag(mesh, Provenance.SIMULATED, tex ? 'nasa-texture' : 'procedural-planet');
}
