export class LODManager {
  constructor() { this.entries = []; }
  register(object3D, { near, far, detail, simple }) {
    this.entries.push({ object3D, near, far, detail, simple });
  }
  update(cameraPosition) {
    for (const e of this.entries) {
      const d = cameraPosition.distanceTo(e.object3D.position);
      const useDetail = d < e.near;
      if (useDetail && e.object3D.geometry !== e.detail) {
        e.object3D.geometry = e.detail;
      } else if (!useDetail && e.object3D.geometry !== e.simple) {
        e.object3D.geometry = e.simple;
      }
    }
  }
}
