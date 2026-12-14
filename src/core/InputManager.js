export class InputManager {
  constructor(domElement) {
    this.keys = new Set();
    this.dom = domElement;
    this._bind();
  }
  _bind() {
    window.addEventListener('keydown', e => this.keys.add(e.code));
    window.addEventListener('keyup', e => this.keys.delete(e.code));
  }
  isDown(code) { return this.keys.has(code); }
  axis() {
    return {
      x: (this.isDown('KeyD') ? 1 : 0) - (this.isDown('KeyA') ? 1 : 0),
      y: (this.isDown('Space') ? 1 : 0) - (this.isDown('KeyC') ? 1 : 0),
      z: (this.isDown('KeyW') ? 1 : 0) - (this.isDown('KeyS') ? 1 : 0)
    };
  }
}