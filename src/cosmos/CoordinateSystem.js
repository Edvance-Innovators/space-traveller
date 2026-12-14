import * as THREE from 'three';
import { SETTINGS } from '@/config/settings.js';

export function equatorialToCartesian(raDeg, decDeg, distanceLy) {
  const ra = THREE.MathUtils.degToRad(raDeg);
  const dec = THREE.MathUtils.degToRad(decDeg);
  const d = distanceLy * SETTINGS.units.sceneUnitPerLightYear;
  return new THREE.Vector3(
    d * Math.cos(dec) * Math.cos(ra),
    d * Math.cos(dec) * Math.sin(ra),
    d * Math.sin(dec)
  );
}

export function galacticToCartesian(lDeg, bDeg, distanceLy) {
  const l = THREE.MathUtils.degToRad(lDeg);
  const b = THREE.MathUtils.degToRad(bDeg);
  const d = distanceLy * SETTINGS.units.sceneUnitPerLightYear;
  return new THREE.Vector3(
    d * Math.cos(b) * Math.cos(l),
    d * Math.cos(b) * Math.sin(l),
    d * Math.sin(b)
  );
}

export const SPHERICAL = { equatorialToCartesian, galacticToCartesian };