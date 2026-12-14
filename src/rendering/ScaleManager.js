import { SETTINGS } from '@/config/settings.js';

export class ScaleManager {
  constructor() { this.currentScale = 1; }
  classify(distanceSceneUnits) {
    const ly = distanceSceneUnits / SETTINGS.units.sceneUnitPerLightYear;
    if (ly < 0.01) return 'solar-system';
    if (ly < 100) return 'stellar-neighborhood';
    if (ly < 100000) return 'galactic';
    return 'intergalactic';
  }
}