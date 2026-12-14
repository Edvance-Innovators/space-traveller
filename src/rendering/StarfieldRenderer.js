import * as THREE from 'three';
import { equatorialToCartesian } from '@/cosmos/CoordinateSystem.js';
import { Provenance, tag } from '@/cosmos/DataProvenance.js';

export class StarfieldRenderer {
  constructor(catalog) { this.catalog = catalog; }
  build() {
    const group = new THREE.Group();
    group.userData.worldSpace = true;
    const positions = [];
    const colors = [];
    for (const star of this.catalog.all()) {
      const p = equatorialToCartesian(star.ra, star.dec, star.distanceLy ?? 1000);
      positions.push(p.x, p.y, p.z);
      colors.push(1, 1, 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ vertexColors: true, size: 2, sizeAttenuation: false });
    group.add(new THREE.Points(geo, mat));
    return tag(group, Provenance.REAL, 'star-catalog');
  }
}