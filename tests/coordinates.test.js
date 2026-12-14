
import { describe, it, expect } from 'vitest';
import { equatorialToCartesian } from '@/cosmos/CoordinateSystem.js';
import { SETTINGS } from '@/config/settings.js';

describe('equatorial to cartesian', () => {
  it('places a star at 0h 0dec 1ly on the +X axis', () => {
    const v = equatorialToCartesian(0, 0, 1);
    expect(v.x).toBeCloseTo(SETTINGS.units.sceneUnitPerLightYear, 3);
    expect(v.y).toBeCloseTo(0, 6);
    expect(v.z).toBeCloseTo(0, 6);
  });

  it('places a star at 90deg RA 0dec on the +Y axis', () => {
    const v = equatorialToCartesian(90, 0, 1);
    expect(v.x).toBeCloseTo(0, 6);
    expect(v.y).toBeCloseTo(SETTINGS.units.sceneUnitPerLightYear, 3);
    expect(v.z).toBeCloseTo(0, 6);
  });

  it('places a star at north celestial pole on +Z', () => {
    const v = equatorialToCartesian(0, 90, 1);
    expect(v.x).toBeCloseTo(0, 6);
    expect(v.y).toBeCloseTo(0, 6);
    expect(v.z).toBeCloseTo(SETTINGS.units.sceneUnitPerLightYear, 3);
  });
});
