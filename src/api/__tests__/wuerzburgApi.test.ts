/**
 * Würzburg data comes from Transitous (MOTIS 2 API). These tests cover the
 * mapping into the app's models, the conversion of stop IDs saved with the
 * previous provider, and the error types the UI relies on.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProviderUnavailableError, StopNotFoundError } from '../errors';
import {
  fetchWuerzburgDepartures,
  linesForStop,
  resetWuerzburgStopIdCache,
  resolveWuerzburgStopId,
  stopFinderWuerzburg,
} from '../wuerzburgApi';

const STOP_ID = 'de-DELFI_de:09663:308:0:11';

const json = (body: unknown, status = 200) =>
  Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    statusText: '',
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response);

/** Stub `fetch` with one handler per URL fragment; returns the mock. */
const stubFetch = (routes: Record<string, () => Promise<Response>>) => {
  const mock = vi.fn((url: string) => {
    const match = Object.keys(routes).find((fragment) => url.includes(fragment));
    if (!match) throw new Error(`Unexpected request: ${url}`);
    return routes[match]();
  });
  vi.stubGlobal('fetch', mock);
  return mock;
};

const stopTime = (overrides: Record<string, unknown> = {}, place: Record<string, unknown> = {}) => ({
  place: {
    name: 'Wü Philosophische Fakultät',
    stopId: STOP_ID,
    lat: 49.78,
    lon: 9.96,
    scheduledDeparture: '2026-12-26T13:24:00Z',
    departure: '2026-12-26T13:24:00Z',
    track: '12',
    ...place,
  },
  mode: 'BUS',
  realTime: false,
  headsign: 'Gerbrunn Casteller Platz',
  tripId: 'trip-1',
  routeShortName: '14',
  displayName: '14',
  ...overrides,
});

const areaStops = [
  { name: 'Wü Philosophische Fakultät', stopId: 'de-DELFI_de:09663:308:0:12', lat: 0, lon: 0 },
  { name: 'Wü Philosophische Fakultät', stopId: 'de-DELFI_de:09663:308:0:11', lat: 0, lon: 0 },
  { name: 'Other dataset', stopId: 'de-amarillo-bw_de:09663:308', lat: 0, lon: 0 },
  { name: 'Similar prefix', stopId: 'de-DELFI_de:09663:3080:0:1', lat: 0, lon: 0 },
];

beforeEach(() => {
  resetWuerzburgStopIdCache();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchWuerzburgDepartures', () => {
  it('maps stop times into departures', async () => {
    const fetchMock = stubFetch({
      '/v6/stoptimes': () =>
        json({
          stopTimes: [
            stopTime({ realTime: true, tripId: 'trip-rt' }, { departure: '2026-12-26T13:27:00Z' }),
            stopTime({ mode: 'TRAM', displayName: '4', headsign: 'Sanderau' }, { track: undefined }),
          ],
        }),
    });

    const departures = await fetchWuerzburgDepartures(STOP_ID);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain(`stopId=${encodeURIComponent(STOP_ID)}`);
    expect(departures).toEqual([
      {
        id: `wue-trip-rt-${new Date('2026-12-26T13:24:00Z').getTime()}`,
        line: '14',
        direction: 'Gerbrunn Casteller Platz',
        scheduledDeparture: new Date('2026-12-26T13:24:00Z'),
        actualDeparture: new Date('2026-12-26T13:27:00Z'),
        delayMinutes: 3,
        platform: '12',
        transportType: 'Bus',
        notifications: [],
      },
      {
        id: `wue-trip-1-${new Date('2026-12-26T13:24:00Z').getTime()}`,
        line: '4',
        direction: 'Sanderau',
        scheduledDeparture: new Date('2026-12-26T13:24:00Z'),
        actualDeparture: null,
        delayMinutes: null,
        platform: null,
        transportType: 'Tram',
        notifications: [],
      },
    ]);
  });

  it('reports no delay for a real-time departure that is on time', async () => {
    stubFetch({ '/v6/stoptimes': () => json({ stopTimes: [stopTime({ realTime: true })] }) });

    const [departure] = await fetchWuerzburgDepartures(STOP_ID);

    expect(departure.actualDeparture).toEqual(new Date('2026-12-26T13:24:00Z'));
    expect(departure.delayMinutes).toBeNull();
  });

  it('leaves out cancelled trips and skipped stops', async () => {
    stubFetch({
      '/v6/stoptimes': () =>
        json({
          stopTimes: [
            stopTime({ tripId: 'a', tripCancelled: true }),
            stopTime({ tripId: 'b', cancelled: true }),
            stopTime({ tripId: 'c' }, { cancelled: true }),
            stopTime({ tripId: 'd' }),
          ],
        }),
    });

    const departures = await fetchWuerzburgDepartures(STOP_ID);

    expect(departures.map((d) => d.id)).toEqual([`wue-d-${new Date('2026-12-26T13:24:00Z').getTime()}`]);
  });

  it('keeps only departures of the requested stop, on any of its platforms', async () => {
    stubFetch({
      '/v6/stoptimes': () =>
        json({
          stopTimes: [
            stopTime({ tripId: 'own' }),
            stopTime({ tripId: 'other-platform' }, { stopId: 'de-DELFI_de:09663:308:0:12' }),
            stopTime({ tripId: 'neighbour' }, { stopId: 'de-DELFI_de:09663:3080:0:1' }),
            stopTime({ tripId: 'other-dataset' }, { stopId: 'at-Railway_de:09663:308:0:11' }),
            stopTime({ tripId: 'no-stop' }, { stopId: undefined }),
          ],
        }),
    });

    const departures = await fetchWuerzburgDepartures(STOP_ID);

    expect(departures.map((d) => d.id.split('-').slice(1, -1).join('-'))).toEqual(['own', 'other-platform']);
  });

  it('returns an empty list for a response without stop times', async () => {
    stubFetch({ '/v6/stoptimes': () => json({}) });

    await expect(fetchWuerzburgDepartures(STOP_ID)).resolves.toEqual([]);
  });

  it('converts a stop ID of the previous provider before fetching', async () => {
    const fetchMock = stubFetch({
      '/v6/map/stops': () => json(areaStops),
      '/v6/stoptimes': () => json({ stopTimes: [stopTime()] }),
    });

    const departures = await fetchWuerzburgDepartures('de:09663:308');

    expect(departures).toHaveLength(1);
    expect(fetchMock.mock.calls[1][0]).toContain(`stopId=${encodeURIComponent(STOP_ID)}`);
  });

  it('throws StopNotFoundError when the provider does not know the stop (HTTP 404)', async () => {
    stubFetch({ '/v6/stoptimes': () => json({ error: 'not found' }, 404) });

    const error = await fetchWuerzburgDepartures(STOP_ID).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(StopNotFoundError);
    expect(error).toMatchObject({ city: 'wue', stopId: STOP_ID });
  });
});

describe('resolveWuerzburgStopId', () => {
  it('returns Transitous IDs unchanged without a request', async () => {
    const fetchMock = stubFetch({});

    await expect(resolveWuerzburgStopId(STOP_ID)).resolves.toBe(STOP_ID);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('picks the first platform of the stop with the legacy ID', async () => {
    stubFetch({ '/v6/map/stops': () => json(areaStops) });

    await expect(resolveWuerzburgStopId('de:09663:308')).resolves.toBe(STOP_ID);
  });

  it('prefers the ID without platform part when the stop has one', async () => {
    stubFetch({
      '/v6/map/stops': () =>
        json([
          { name: 'Würzburg Hbf', stopId: 'de-DELFI_de:09663:177:1:1', lat: 0, lon: 0 },
          { name: 'Würzburg Hbf', stopId: 'de-DELFI_de:09663:177', lat: 0, lon: 0 },
        ]),
    });

    await expect(resolveWuerzburgStopId('de:09663:177')).resolves.toBe('de-DELFI_de:09663:177');
  });

  it('finds a stop that only exists without platform part', async () => {
    stubFetch({ '/v6/map/stops': () => json([{ name: 'Würzburg Süd', stopId: 'de-DELFI_de:09663:54', lat: 0, lon: 0 }]) });

    await expect(resolveWuerzburgStopId('de:09663:54')).resolves.toBe('de-DELFI_de:09663:54');
  });

  it('loads the stop list only once for several conversions', async () => {
    const fetchMock = stubFetch({ '/v6/map/stops': () => json(areaStops) });

    await Promise.all([resolveWuerzburgStopId('de:09663:308'), resolveWuerzburgStopId('de:09663:3080')]);
    await resolveWuerzburgStopId('de:09663:308');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws StopNotFoundError for a legacy ID without a matching stop', async () => {
    stubFetch({ '/v6/map/stops': () => json(areaStops) });

    const error = await resolveWuerzburgStopId('de:09663:999').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(StopNotFoundError);
    expect(error).toMatchObject({ city: 'wue', stopId: 'de:09663:999' });
  });

  it('retries loading the stop list after a failure', async () => {
    stubFetch({ '/v6/map/stops': () => json({}, 500) });
    await expect(resolveWuerzburgStopId('de:09663:308')).rejects.toThrow();

    stubFetch({ '/v6/map/stops': () => json(areaStops) });
    await expect(resolveWuerzburgStopId('de:09663:308')).resolves.toBe(STOP_ID);
  });
});

describe('stopFinderWuerzburg', () => {
  const place = (stopId: string, name: string) => ({ name, stopId, lat: 0, lon: 0 });
  const searchStops = [
    place('de-DELFI_de:09663:348:1:02', 'Würzburg Sanderring'),
    place('de-DELFI_de:09663:348:1:01', 'Würzburg Sanderring'),
    place('de-DELFI_de:09663:348:10:11', 'Würzburg, Sanderring'),
    place('de-amarillo-bw_de:09663:348', 'Würzburg, Sanderring'),
    place('de-DELFI_de:09663:346:0:1', 'Würzburg Sanderglacisstraße'),
    place('de-DELFI_de:09663:177', 'Würzburg Hbf'),
    place('at-Railway_de:09663:177:2:2', 'Würzburg Hbf'),
    place('de-DELFI_de:09663:179:0:1', 'Würzburg, Hauptbahnhof West'),
    place('de-DELFI_de:09663:308:0:11', 'Wü Philosophische Fakultät'),
    place('de-DELFI_de:09679:2053:0:21', 'Gerbrunn Casteller Platz'),
    place('de-DELFI_de:09679:3101:0:1', 'Höchberg Sandäcker'),
  ];

  it('finds stops by a part of the name, one entry per stop', async () => {
    stubFetch({ '/v6/map/stops': () => json(searchStops) });

    await expect(stopFinderWuerzburg('Sander')).resolves.toEqual([
      { id: 'de-DELFI_de:09663:346:0:1', name: 'Sanderglacisstraße', city: 'wue', longName: 'Würzburg Sanderglacisstraße' },
      { id: 'de-DELFI_de:09663:348:10:11', name: 'Sanderring', city: 'wue', longName: 'Würzburg Sanderring' },
    ]);
  });

  it('lists names starting with the query first', async () => {
    stubFetch({ '/v6/map/stops': () => json(searchStops) });

    const stops = await stopFinderWuerzburg('sand');

    expect(stops.map((s) => s.name)).toEqual(['Sanderglacisstraße', 'Sanderring', 'Höchberg Sandäcker']);
  });

  it('ignores case, umlauts and word order', async () => {
    stubFetch({ '/v6/map/stops': () => json(searchStops) });

    const stops = await stopFinderWuerzburg('fakultat PHILOSOPHISCHE');

    expect(stops.map((s) => s.id)).toEqual(['de-DELFI_de:09663:308:0:11']);
  });

  it.each(['Hbf', 'Hauptbahnhof'])('finds the main station for "%s" with its DELFI ID', async (query) => {
    stubFetch({ '/v6/map/stops': () => json(searchStops) });

    const stops = await stopFinderWuerzburg(query);

    expect(stops[0]).toEqual({ id: 'de-DELFI_de:09663:177', name: 'Hbf', city: 'wue', longName: 'Würzburg Hbf' });
    expect(stops.map((s) => s.name)).toContain('Hauptbahnhof West');
    expect(stops.every((s) => s.id.startsWith('de-DELFI_'))).toBe(true);
  });

  it('returns nothing for a query without letters or digits, without a request', async () => {
    const fetchMock = stubFetch({});

    await expect(stopFinderWuerzburg(' - ')).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the stop list only once for several searches', async () => {
    const fetchMock = stubFetch({ '/v6/map/stops': () => json(searchStops) });

    await stopFinderWuerzburg('Sander');
    await stopFinderWuerzburg('Gerbrunn');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('linesForStop', () => {
  it('maps and sorts the routes serving the stop, one entry per line', async () => {
    stubFetch({
      '/v6/stop': () =>
        json({
          routes: [
            { routeShortName: '214', mode: 'BUS' },
            { routeShortName: '14', mode: 'BUS' },
            { routeShortName: '14', mode: 'BUS' },
            { routeShortName: '35', mode: 'BUS' },
            { routeShortName: '35', mode: 'ODM' },
            { routeShortName: '214', mode: 'BUS' },
            { routeShortName: '5', mode: 'TRAM' },
            { routeShortName: '', routeLongName: '', mode: 'BUS' },
          ],
        }),
    });

    await expect(linesForStop(STOP_ID)).resolves.toEqual([
      { name: '5', direction: '', type: 'Tram' },
      { name: '14', direction: '', type: 'Bus' },
      { name: '35', direction: '', type: 'Bus' },
      { name: '214', direction: '', type: 'Bus' },
    ]);
  });
});

describe('Würzburg API when the provider blocks access (HTTP 429)', () => {
  it.each([
    ['fetchWuerzburgDepartures', () => fetchWuerzburgDepartures(STOP_ID)],
    ['fetchWuerzburgDepartures (legacy ID)', () => fetchWuerzburgDepartures('de:09663:1')],
    ['stopFinderWuerzburg', () => stopFinderWuerzburg('Sanderring')],
    ['linesForStop', () => linesForStop(STOP_ID)],
  ])('%s throws ProviderUnavailableError', async (_name, call) => {
    vi.stubGlobal('fetch', vi.fn(() => json('Too Many Requests', 429)));

    const error = await call().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ProviderUnavailableError);
    expect(error).toMatchObject({ city: 'wue', status: 429 });
  });

  it('keeps throwing a plain Error for other HTTP failures', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json({}, 500)));

    const error = await stopFinderWuerzburg('Sanderring').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(ProviderUnavailableError);
  });
});
