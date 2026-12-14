import { Vessel } from './Vessel.js';
import { FlightController } from './FlightController.js';
import { bus } from '@/core/EventBus.js';

export class VesselManager {
  constructor(input) {
    this.vessels = new Map();
    this.input = input;
    this.activeId = null;
  }
  load(configs) {
    configs.forEach(cfg => {
      const v = new Vessel(cfg);
      v.controller = new FlightController(v, this.input);
      this.vessels.set(cfg.id, v);
    });
    this.setActive(configs[0].id);
  }
  setActive(id) {
    this.activeId = id;
    bus.emit('vessel:active', this.vessels.get(id));
  }
  get active() { return this.vessels.get(this.activeId); }
  update(dt) { this.active?.controller.update(dt); }
}