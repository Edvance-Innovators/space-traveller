export const SETTINGS = {
  units: { sceneUnitPerAU: 1.0, sceneUnitPerLightYear: 63241.077, kmPerAU: 149597870.7, lyPerParsec: 3.26156 },
  render: { fov: 60, near: 0.001, far: 1e9, logarithmicDepthBuffer: true },
  precision: {
    originShiftThreshold: 5000,   // was 1e4 — shift earlier
    maxSafeDistance: 1e6
  },
  time: { defaultSpeed: 1, maxSpeed: 1e7, minSpeed: -1e7 },
  data: { provenance: { REAL: 'real', SIMULATED: 'simulated', INTERPOLATED: 'interpolated' } }
};
