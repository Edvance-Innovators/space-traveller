import { equatorialToCartesian } from './CoordinateSystem.js';

export class StarCatalog {
  constructor() { this.stars = new Map(); }
  async load(url) {
    const res = await fetch(url);
    const data = await res.json();
    data.forEach(s => this.stars.set(s.id, s));
    return this;
  }
  get(id) { return this.stars.get(id); }
  all() { return [...this.stars.values()]; }
  toScenePosition(star) {
    return equatorialToCartesian(star.ra, star.dec, star.distanceLy ?? 0);
  }
}