import { bus } from '@/core/EventBus.js';

export class HUD {
  constructor(root) {
    this.root = root;
    this.el = document.createElement('div');
    this.el.className = 'hud';
    this.el.innerHTML = '<div class="hud-coords">---</div><div class="hud-time">---</div><div class="hud-vessel">---</div>';
    root.appendChild(this.el);
    bus.on('vessel:moved', p => {
      this.el.querySelector('.hud-coords').textContent =
        'X:' + p.x.toFixed(2) + ' Y:' + p.y.toFixed(2) + ' Z:' + p.z.toFixed(2);
    });
    bus.on('time:changed', d => {
      this.el.querySelector('.hud-time').textContent = d.toISOString().slice(0, 19);
    });
    bus.on('vessel:active', v => {
      this.el.querySelector('.hud-vessel').textContent = v.config.name;
    });
  }
}