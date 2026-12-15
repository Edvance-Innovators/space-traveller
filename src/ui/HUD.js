import { bus } from '@/core/EventBus.js';

export class HUD {
  constructor(root) {
    this.root = root;
    this.el = document.createElement('div');
    this.el.className = 'hud';
    this.el.innerHTML = `
      <div class="hud-coords">---</div>
      <div class="hud-time">---</div>
      <div class="hud-vessel">---</div>
      <div class="hud-camera">camera: ---</div>
      <div class="hud-speed">speed: ---</div>
      <div class="hud-scale">scale: ---</div>
    `;
    root.appendChild(this.el);

    bus.on('vessel:moved', (p) => {
      this.el.querySelector('.hud-coords').textContent =
        `X:${p.x.toFixed(2)} Y:${p.y.toFixed(2)} Z:${p.z.toFixed(2)}`;
    });

    bus.on('time:changed', (d) => {
      this.el.querySelector('.hud-time').textContent = d.toISOString().slice(0, 19);
    });

    bus.on('vessel:active', (v) => {
      this._vesselName = v.config.name;
      this._renderVessel();
    });

    bus.on('camera:mode', (mode) => {
      this._cameraMode = mode;
      this._renderCamera();
    });

    bus.on('camera:target', (name) => {
      this._cameraTarget = name;
      this._renderCamera();
    });

    bus.on('camera:zoom', (z) => {
      this._cameraZoom = z;
      this._renderCamera();
    });

    bus.on('time:speed', (s) => {
      this._renderSpeed(s);
    });
    bus.on('scale:changed', (scale) => {
      console.log('scale:', scale);
    });
    bus.on('scale:changed', (scale) => {
      const el = this.el.querySelector('.hud-scale');
      if (el) el.textContent = `scale: ${scale}`;
    });
  }

  _renderVessel() {
    const el = this.el.querySelector('.hud-vessel');
    if (this._vesselName) el.textContent = `vessel: ${this._vesselName}`;
  }

  _renderCamera() {
    const el = this.el.querySelector('.hud-camera');
    const mode = this._cameraMode || 'chase';
    const target = this._cameraTarget ? ` → ${this._cameraTarget}` : '';
    const zoom = this._cameraZoom ? ` (zoom ${this._cameraZoom.toFixed(2)}×)` : '';
    el.textContent = `camera: ${mode}${target}${zoom}`;
  }

  _renderSpeed(s) {
    const el = this.el.querySelector('.hud-speed');
    const v = s ?? 1;
    const label = Math.abs(v) >= 1e6
      ? (v / 1e6).toFixed(1) + 'Mx'
      : Math.abs(v) >= 1e3
        ? (v / 1e3).toFixed(1) + 'kx'
        : v + 'x';
    el.textContent = `speed: ${label}`;
  }
}
