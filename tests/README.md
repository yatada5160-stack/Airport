# Unit tests

The application is a single ASP.NET Razor view (`airport_map.cshtml`) with a
large block of inline JavaScript and **no prior test coverage**. These tests
add unit coverage for that JavaScript logic.

## How it works

`loadViewScript.js` reads the real `<script>` block out of
`airport_map.cshtml`, replaces the one unquoted Razor token
(`@Html.Raw(Json.Encode(airportBanks))`) with an empty array, and evaluates the
script inside jsdom with jQuery available. This means the tests exercise the
**actual shipped code** instead of a hand-copied duplicate that could drift.
Server-provided config (category ids, advertisement id, floor data) is injected
via the `setCatIds` / `setPlacesAdvertisementId` / `setGroupedData` helpers.

## Running

```bash
npm install
npm test            # run the suite
npm run test:coverage
```

> Note: the `--coverage` report only instruments `loadViewScript.js`; the view
> script is evaluated dynamically and cannot be instrumented by istanbul, so the
> percentage is not representative of what the tests actually cover.

## What is covered

| Function          | File                     |
| ----------------- | ------------------------ |
| `getIataByName`   | `getIataByName.test.js`  |
| `latLngToSvg`     | `coordinates.test.js`    |
| `getCoordsByIata` | `coordinates.test.js`    |
| `getPlaceType`    | `classification.test.js` |
| `getActivityIcon` | `classification.test.js` |
| `updateStats`     | `rendering.test.js`      |
| `renderBooths`    | `rendering.test.js`      |
