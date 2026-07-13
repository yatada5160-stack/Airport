const { loadViewScript } = require('./loadViewScript');

describe('getPlaceType', () => {
  let view;

  beforeAll(() => {
    view = loadViewScript();
    view.setPlacesAdvertisementId('99');
  });

  test('classifies an item as advertising place when ids match', () => {
    const pt = view.fns.getPlaceType({ ActivityTitleId: 99 });
    expect(pt.type).toBe('PlacesAdvertisement');
    expect(pt.icon).toBe('bi-megaphone');
  });

  test('compares ids as strings (number vs string equivalence)', () => {
    expect(view.fns.getPlaceType({ ActivityTitleId: '99' }).type).toBe('PlacesAdvertisement');
  });

  test('classifies everything else as a regular airport location', () => {
    const pt = view.fns.getPlaceType({ ActivityTitleId: 1 });
    expect(pt.type).toBe('AirportLocation');
    expect(pt.icon).toBe('bi-building');
  });
});

describe('getActivityIcon', () => {
  let view;

  beforeAll(() => {
    view = loadViewScript();
    view.setCatIds({
      restaurant: '1',
      services: '2',
      packaging: '3',
      parking: '4',
      advertisement: '5',
      ceremony: '6',
    });
  });

  test.each([
    ['1', 'bi-cup-straw', '#d97706'],
    ['2', 'bi-bag', '#2563eb'],
    ['3', 'bi-box-seam', '#7c3aed'],
    ['4', 'bi-p-circle', '#059669'],
    ['5', 'bi-megaphone', '#dc2626'],
    ['6', 'bi-stars', '#0891b2'],
  ])('maps category id %s to its icon/color', (id, icon, color) => {
    const res = view.fns.getActivityIcon(id);
    expect(res.icon).toBe(icon);
    expect(res.color).toBe(color);
  });

  test('accepts numeric ids too (string coercion)', () => {
    expect(view.fns.getActivityIcon(1).icon).toBe('bi-cup-straw');
  });

  test('returns the "other" fallback for unknown category ids', () => {
    const res = view.fns.getActivityIcon('999');
    expect(res.icon).toBe('bi-pin-map');
    expect(res.label).toBe('سایر');
  });
});
