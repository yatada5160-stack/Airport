const { loadViewScript } = require('./loadViewScript');

describe('latLngToSvg', () => {
  let latLngToSvg;

  beforeAll(() => {
    latLngToSvg = loadViewScript().fns.latLngToSvg;
  });

  // x = ((lng - 44) / (63 - 44)) * (980 - 26) + 26 - 15
  // y = ((40 - lat) / (40 - 25)) * (954 - 3) + 3
  test('maps the left/top boundary (lng=44, lat=40) to (11, 3)', () => {
    const p = latLngToSvg(40, 44);
    expect(p.x).toBeCloseTo(11, 6);
    expect(p.y).toBeCloseTo(3, 6);
  });

  test('maps the right/bottom boundary (lng=63, lat=25) to (965, 954)', () => {
    const p = latLngToSvg(25, 63);
    expect(p.x).toBeCloseTo(965, 6);
    expect(p.y).toBeCloseTo(954, 6);
  });

  test('is linear: the midpoint lng maps to the midpoint x', () => {
    const p = latLngToSvg(32.5, 53.5);
    expect(p.x).toBeCloseTo((11 + 965) / 2, 6);
    expect(p.y).toBeCloseTo((3 + 954) / 2, 6);
  });

  test('returns numeric coordinates', () => {
    const p = latLngToSvg(35.6892, 51.3114);
    expect(typeof p.x).toBe('number');
    expect(typeof p.y).toBe('number');
    expect(Number.isNaN(p.x)).toBe(false);
    expect(Number.isNaN(p.y)).toBe(false);
  });
});

describe('getCoordsByIata', () => {
  let view;

  beforeAll(() => {
    view = loadViewScript();
  });

  test('uses the real coordinates table for a known IATA code', () => {
    const { lat, lng } = view.getRealCoords().THR;
    expect(view.fns.getCoordsByIata('THR')).toEqual(view.fns.latLngToSvg(lat, lng));
  });

  test('falls back to the country centroid (32.4, 53.6) for unknown codes', () => {
    expect(view.fns.getCoordsByIata('ZZZ')).toEqual(view.fns.latLngToSvg(32.4, 53.6));
  });
});
