// J2000 mean orbital elements + rates (per century)
// Source: JPL "Approximate Positions of the Planets" (Table 1, 1800-2050 AD)
const PLANETS = {
  mercury: { a: 0.38709927, e: 0.20563593, i: 7.00497902, L: 252.25032350, Lrate: 149472.67411175, peri: 77.45779628, perirate: 0.16047689, node: 48.33076593, noderate: -0.12534081 },
  venus:   { a: 0.72333566, e: 0.00677672, i: 3.39467605, L: 181.97909950, Lrate: 58517.81538729, peri: 131.60246718, perirate: 0.00268329, node: 76.67984255, noderate: -0.27769418 },
  earth:   { a: 1.00000261, e: 0.01671123, i: -0.00001531, L: 100.46457166, Lrate: 35999.37244981, peri: 102.93768193, perirate: 0.32327364, node: 0.0, noderate: 0.0 },
  mars:    { a: 1.52371034, e: 0.09339410, i: 1.84969142, L: -4.55343205, Lrate: 19140.30268499, peri: -23.94362959, perirate: 0.44441088, node: 49.55953891, noderate: -0.29257343 },
  jupiter: { a: 5.20288700, e: 0.04838624, i: 1.30439695, L: 34.39644051, Lrate: 3034.74612775, peri: 14.72847983, perirate: 0.21252668, node: 100.47390909, noderate: 0.20469106 },
  saturn:  { a: 9.53667594, e: 0.05386179, i: 2.48599187, L: 49.95424423, Lrate: 1222.49362201, peri: 92.59887831, perirate: -0.41897216, node: 113.66242448, noderate: -0.28867794 },
  uranus:  { a: 19.18916464, e: 0.04725744, i: 0.77263783, L: 313.23810451, Lrate: 428.48202785, peri: 170.95427630, perirate: 0.40805281, node: 74.01692503, noderate: 0.04240589 },
  neptune: { a: 30.06992276, e: 0.00859048, i: 1.77004347, L: -55.12002969, Lrate: 218.45945325, peri: 44.96476227, perirate: -0.32241464, node: 131.78422574, noderate: -0.00508664 }
};

const DEG = Math.PI / 180;

export class Ephemeris {
  constructor(clock) { this.clock = clock; }

  planetPosition(name) {
    const el = PLANETS[name];
    if (!el) return { x: 0, y: 0, z: 0 };

    const T = (this.clock.julianDate() - 2451545.0) / 36525; // centuries since J2000

    // Rates per century → angles in degrees
    const L    = el.L    + el.Lrate    * T;
    const peri = el.peri + el.perirate * T;
    const node = el.node + el.noderate * T;

    const M = ((L - peri) % 360) * DEG; // mean anomaly (rad)

    // Solve Kepler's equation
    let E = M;
    for (let k = 0; k < 10; k++) {
      E = E - (E - el.e * Math.sin(E) - M) / (1 - el.e * Math.cos(E));
    }

    const nu = 2 * Math.atan2(
      Math.sqrt(1 + el.e) * Math.sin(E / 2),
      Math.sqrt(1 - el.e) * Math.cos(E / 2)
    );

    const r = el.a * (1 - el.e * Math.cos(E));
    const xOrb = r * Math.cos(nu);
    const yOrb = r * Math.sin(nu);

    const omega = (peri - node) * DEG;
    const inc = el.i * DEG;
    const nodeRad = node * DEG;

    const x1 = xOrb * Math.cos(omega) - yOrb * Math.sin(omega);
    const y1 = xOrb * Math.sin(omega) + yOrb * Math.cos(omega);

    const x = x1;
    const y = y1 * Math.cos(inc);
    const z = y1 * Math.sin(inc);

    const xE = x * Math.cos(nodeRad) - y * Math.sin(nodeRad);
    const yE = x * Math.sin(nodeRad) + y * Math.cos(nodeRad);
    const zE = z;

    return { x: xE, y: yE, z: zE };
  }
}
