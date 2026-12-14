import { SETTINGS } from '@/config/settings.js';
import { bus } from './EventBus.js';

export class AstroClock {
  constructor(startDate = new Date()) {
    this.baseMs = startDate.getTime();
    this.elapsedSimMs = 0;
    this.speed = SETTINGS.time.defaultSpeed;
    this.paused = false;
  }
  tick(dtRealSeconds) {
    if (this.paused) return;
    this.elapsedSimMs += dtRealSeconds * 1000 * this.speed;
    bus.emit('time:changed', this.now());
  }
  now() { return new Date(this.baseMs + this.elapsedSimMs); }
  julianDate() { return this.now().getTime() / 86400000 + 2440587.5; }
  setSpeed(s) { this.speed = Math.max(SETTINGS.time.minSpeed, Math.min(SETTINGS.time.maxSpeed, s)); }
  pause() { this.paused = true; }
  resume() { this.paused = false; }
  jumpTo(date) { this.baseMs = date.getTime(); this.elapsedSimMs = 0; }
  rewind(ms) { this.elapsedSimMs -= ms; }
}