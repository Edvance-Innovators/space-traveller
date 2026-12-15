import { SETTINGS } from '@/config/settings.js';
import { bus } from '@/core/EventBus.js';

export class FloatingOrigin {
  constructor(sceneManager) {
    this.sm = sceneManager;
    this.lastShift = 0;
  }

  update(targetPosition) {
    const dist = targetPosition.distanceTo(this.sm.origin);
    if (dist > SETTINGS.precision.originShiftThreshold) {
      this.sm.shiftOrigin(targetPosition.clone());
      this.lastShift = performance.now();
      bus.emit('origin:shifted', this.sm.origin.clone());
    }
  }
}
