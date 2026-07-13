const { loadViewScript } = require('./loadViewScript');

const STAT_MARKUP = `
  <span id="statBlue"></span><span id="statGreen"></span>
  <span id="statYellow"></span><span id="statRed"></span><span id="statGray"></span>
`;

describe('updateStats', () => {
  let view;

  beforeEach(() => {
    document.body.innerHTML = STAT_MARKUP;
    view = loadViewScript();
  });

  test('counts items by PlaceState and writes each stat cell', () => {
    view.fns.updateStats([
      { PlaceState: 'blue' },
      { PlaceState: 'blue' },
      { PlaceState: 'green' },
      { PlaceState: 'red' },
      { PlaceState: 'gray' },
      { PlaceState: 'unknown-state' },
    ]);
    expect(document.getElementById('statBlue').textContent).toBe('2');
    expect(document.getElementById('statGreen').textContent).toBe('1');
    expect(document.getElementById('statYellow').textContent).toBe('0');
    expect(document.getElementById('statRed').textContent).toBe('1');
    expect(document.getElementById('statGray').textContent).toBe('1');
  });

  test('writes zeros for an empty list', () => {
    view.fns.updateStats([]);
    expect(document.getElementById('statBlue').textContent).toBe('0');
    expect(document.getElementById('statGray').textContent).toBe('0');
  });
});

describe('renderBooths', () => {
  let view;

  const booth = (over) => ({
    Id: 1,
    Widh: '4',
    Length: '4',
    ActivityTitleId: 1,
    PlaceState: 'blue',
    PlaceName: 'Test',
    PlaceCode: 'A1',
    layer: 'همکف',
    ...over,
  });

  beforeEach(() => {
    document.body.innerHTML = `
      <input id="activityFilter" value="" />
      <input id="placeTypeFilter" value="" />
      <div id="emptyFloorMsg"></div>
      <div id="boothStage"></div>
      ${STAT_MARKUP}
    `;
    view = loadViewScript();
    view.setCatIds({
      restaurant: '1', services: '2', packaging: '3',
      parking: '4', advertisement: '5', ceremony: '6',
    });
    view.setPlacesAdvertisementId('99');
  });

  test('renders one booth element per item', () => {
    view.fns.renderBooths([booth({ Id: 1 }), booth({ Id: 2 }), booth({ Id: 3 })]);
    expect(document.querySelectorAll('#boothStage .gy-booth').length).toBe(3);
    expect(document.getElementById('emptyFloorMsg').style.display).toBe('none');
  });

  test('shows the empty message and renders nothing for an empty floor', () => {
    view.fns.renderBooths([]);
    expect(document.querySelectorAll('#boothStage .gy-booth').length).toBe(0);
    expect(document.getElementById('emptyFloorMsg').style.display).not.toBe('none');
  });

  test('filters by selected activity', () => {
    document.getElementById('activityFilter').value = '2';
    view.fns.renderBooths([
      booth({ Id: 1, ActivityTitleId: 1 }),
      booth({ Id: 2, ActivityTitleId: 2 }),
      booth({ Id: 3, ActivityTitleId: 2 }),
    ]);
    expect(document.querySelectorAll('#boothStage .gy-booth').length).toBe(2);
  });

  test('filters by selected place type (advertising places)', () => {
    document.getElementById('placeTypeFilter').value = 'PlacesAdvertisement';
    view.fns.renderBooths([
      booth({ Id: 1, ActivityTitleId: 1 }),
      booth({ Id: 2, ActivityTitleId: 99 }),
    ]);
    const rendered = document.querySelectorAll('#boothStage .gy-booth');
    expect(rendered.length).toBe(1);
    expect(rendered[0].getAttribute('data-id')).toBe('2');
  });

  test('sorts booths by area (largest first)', () => {
    view.fns.renderBooths([
      booth({ Id: 'small', Widh: '2', Length: '2' }),
      booth({ Id: 'big', Widh: '10', Length: '10' }),
      booth({ Id: 'mid', Widh: '5', Length: '5' }),
    ]);
    const ids = [...document.querySelectorAll('#boothStage .gy-booth')].map((el) =>
      el.getAttribute('data-id')
    );
    expect(ids).toEqual(['big', 'mid', 'small']);
  });
});
