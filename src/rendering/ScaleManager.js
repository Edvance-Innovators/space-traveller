import { SETTINGS } from '@/config/settings.js';
import { bus } from '@/core/EventBus.js';

export class ScaleManager {
  constructor() {
    this.currentScale = 'solar-system';
    this.thresholds = {
      'solar-system': 1e-2,        // < 0.01 ly
      'stellar-neighborhood': 100, // < 100 ly
      'galactic': 100000,          // < 100k ly
      'intergalactic': Infinity
    };
  }

  classify(distanceSceneUnits) {
    const ly = distanceSceneUnits / SETTINGS.units.sceneUnitPerLightYear;
    if (ly < this.thresholds['solar-system']) return 'solar-system';
    if (ly < this.thresholds['stellar-neighborhood']) return 'stellar-neighborhood';
    if (ly < this.thresholds['galactic']) return 'galactic';
    return 'intergalactic';
  }

  update(cameraPosition) {
    const distFromOrigin = cameraPosition.length();
    const scale = this.classify(distFromOrigin);
    if (scale !== this.currentScale) {
      this.currentScale = scale;
      bus.emit('scale:changed', scale);
    }
    return scale;
  }
}
