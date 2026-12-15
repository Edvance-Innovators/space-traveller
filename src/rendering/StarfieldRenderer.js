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
    const sizes = [];

    for (const star of this.catalog.all()) {
      const p = equatorialToCartesian(star.ra, star.dec, star.distanceLy ?? 1000);
      positions.push(p.x, p.y, p.z);

      // Color from magnitude: brighter = whiter/yellow, dimmer = orange/red
      const mag = star.mag ?? 5;
      const t = Math.max(0, Math.min(1, (mag + 1.5) / 10)); // 0 bright, 1 dim
      colors.push(1.0, 1.0 - t * 0.4, 1.0 - t * 0.7);

      // Size inversely related to magnitude
      sizes.push(Math.max(0.5, 4 - mag * 0.3));
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: { uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) } },
      vertexShader: `
        attribute float size;
        varying vec3 vColor;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * uPixelRatio * (300.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c);
          if (d > 0.5) discard;
          float alpha = 1.0 - smoothstep(0.3, 0.5, d);
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    group.add(new THREE.Points(geo, mat));
    return tag(group, Provenance.REAL, 'star-catalog');
  }
}
