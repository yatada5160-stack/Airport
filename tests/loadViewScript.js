/**
 * Loads the inline <script> from airport_map.cshtml and evaluates it in the
 * current jsdom environment so the *actual shipped* functions can be unit
 * tested (rather than a hand-copied duplicate that could drift).
 *
 * The Razor view contains exactly one bare (unquoted) server token inside the
 * script block, `@Html.Raw(Json.Encode(airportBanks))`, which is not valid
 * JavaScript. It is replaced with an empty array literal. Every other Razor
 * token in the block is inside quotes and therefore already a valid JS string.
 */
const fs = require('fs');
const path = require('path');

const VIEW_PATH = path.join(__dirname, '..', 'airport_map.cshtml');

// Names of the functions defined at the top level of the view's script block
// that we want to expose to the tests.
const EXPORTED_FUNCTIONS = [
  'getIataByName',
  'latLngToSvg',
  'getCoordsByIata',
  'getPlaceType',
  'getActivityIcon',
  'initMap',
  'bindEvents',
  'applyZoom',
  'openOverlay',
  'closeOverlay',
  'renderBooths',
  'updateStats',
  'ShowBoothDetails',
];

function extractScript(source) {
  const match = source.match(/<script>([\s\S]*?)<\/script>/i);
  if (!match) {
    throw new Error('No <script> block found in airport_map.cshtml');
  }
  return match[1];
}

function sanitizeRazor(script) {
  // The only unquoted Razor expression; becomes an empty airport list.
  return script.replace(/@Html\.Raw\(Json\.Encode\(airportBanks\)\)/g, '[]');
}

/**
 * Evaluates the view script inside a wrapper function and returns the exposed
 * functions plus helpers that let tests inject the server-provided config
 * (category ids, advertisement id, grouped floor data) which is normally
 * supplied by Razor at render time.
 */
function loadViewScript() {
  const source = fs.readFileSync(VIEW_PATH, 'utf8');
  const script = sanitizeRazor(extractScript(source));

  const returnStatement = `
    ; return {
      fns: { ${EXPORTED_FUNCTIONS.join(', ')} },
      setCatIds: function (c) { catIds = c; },
      setPlacesAdvertisementId: function (v) { placesAdvertisementId = v; },
      setGroupedData: function (g) { groupedData = g; },
      getGroupedData: function () { return groupedData; },
      getStateColors: function () { return stateColors; },
      getStateTexts: function () { return stateTexts; },
      getRealCoords: function () { return realCoords; }
    };
  `;

  // eslint-disable-next-line no-new-func
  const factory = new Function(
    'window',
    'document',
    '$',
    'jQuery',
    'alert',
    script + returnStatement
  );

  const jQuery = require('jquery');
  const alertStub = () => {};

  return factory(window, document, jQuery, jQuery, alertStub);
}

module.exports = { loadViewScript };
