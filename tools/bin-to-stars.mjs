import { readFileSync, writeFileSync } from 'fs';

const buf = readFileSync('public/data/gaia_merged.bin');
const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);

const HEADER_SIZE = 16;
const STAR_SIZE = 36;
const count = Number(dv.getBigUint64(8, true)); // from header
console.log(`Header says ${count} stars, file is ${buf.length} bytes`);

const stars = [];
let skipped = 0;
for (let i = 0; i < count; i++) {
  const off = HEADER_SIZE + i * STAR_SIZE;
  if (off + STAR_SIZE > buf.length) break;

  const source_id = dv.getBigInt64(off, true).toString();
  const ra = dv.getFloat64(off + 8, true);
  const dec = dv.getFloat64(off + 16, true);
  const mag = dv.getFloat32(off + 24, true);
  const parallax = dv.getFloat32(off + 28, true);

  if (!isFinite(ra) || !isFinite(dec) || !isFinite(mag)) { skipped++; continue; }
  if (ra < 0 || ra > 360 || dec < -90 || dec > 90) { skipped++; continue; }

  const distanceLy = (parallax > 0.001 && parallax < 1000)
    ? (1000 / parallax) * 3.26156
    : null;
  stars.push({
    id: `gaia-${source_id}`,
    name: `Gaia DR3 ${source_id}`,
    ra, dec, distanceLy, mag,
    source: 'gaia-dr3-tetra3rs'
  });
}

writeFileSync('public/data/stars.json', JSON.stringify(stars, null, 2));
console.log(`Wrote ${stars.length} valid stars (skipped ${skipped}) to public/data/stars.json`);
