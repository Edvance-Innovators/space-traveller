import { SETTINGS } from '@/config/settings.js';

export class FloatingOrigin {
  constructor(sceneManager) { this.sm = sceneManager; }
  update(targetPosition) {
    const dist = targetPosition.distanceTo(this.sm.origin);
    if (dist > SETTINGS.precision.originShiftThreshold) {
      this.sm.shiftOrigin(targetPosition.clone());
    }
  }
}