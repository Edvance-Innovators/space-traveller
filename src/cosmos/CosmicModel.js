import { StarCatalog } from './StarCatalog.js';
import { Ephemeris } from './Ephemeris.js';

export class CosmicModel {
  constructor(clock) {
    this.clock = clock;
    this.stars = new StarCatalog();
    this.ephemeris = new Ephemeris(clock);
  }
  async init() {
    await this.stars.load('/data/stars.json');
    return this;
  }
  query(raDeg, decDeg, radiusLy) {
    return this.stars.all().filter(s => {
      const d = Math.hypot(s.ra - raDeg, s.dec - decDeg);
      return d < radiusLy;
    });
  }
}