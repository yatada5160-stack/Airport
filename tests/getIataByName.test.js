const { loadViewScript } = require('./loadViewScript');

describe('getIataByName', () => {
  let getIataByName;

  beforeAll(() => {
    getIataByName = loadViewScript().fns.getIataByName;
  });

  test('returns "???" for empty / nullish input', () => {
    expect(getIataByName('')).toBe('???');
    expect(getIataByName(null)).toBe('???');
    expect(getIataByName(undefined)).toBe('???');
  });

  test('maps full official airport names to their IATA code', () => {
    expect(getIataByName('فرودگاه بین المللی مهرآباد')).toBe('THR');
    expect(getIataByName('فرودگاه بین المللی امام خمینی')).toBe('IKA');
    expect(getIataByName('فرودگاه بین المللی کیش')).toBe('KIH');
  });

  test('maps short / colloquial city names', () => {
    expect(getIataByName('مهرآباد')).toBe('THR');
    expect(getIataByName('مشهد')).toBe('MHD');
    expect(getIataByName('شیراز')).toBe('SYZ');
    expect(getIataByName('کیش')).toBe('KIH');
  });

  test('matches when the known name is a substring of the input', () => {
    expect(getIataByName('پرواز به مقصد اصفهان امروز')).toBe('IFN');
  });

  test('falls back to first three chars upper-cased for unknown names', () => {
    expect(getIataByName('Somewhere Else')).toBe('SOM');
    expect(getIataByName('xy')).toBe('XY');
  });
});
