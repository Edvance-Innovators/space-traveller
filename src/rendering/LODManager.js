export class LODManager {
  constructor() { this.lods = []; }
  register(object3D, distances) { this.lods.push({ object3D, distances }); }
  update(cameraPosition) {
    for (const { object3D } of this.lods) {
      void cameraPosition.distanceTo(object3D.position);
    }
  }
}