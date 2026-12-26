import type {
  BasicStop,
  Departure,
  Line,
  TransitousPlace,
  TransitousStopResponse,
  TransitousStopTimesResponse,
} from '../models/index';
import { loggers } from '../utils/logger';
import { StopNotFoundError, throwIfProviderBlocked } from './errors';

/**
 * Würzburg data comes from Transitous (https://transitous.org), a community-run
 * MOTIS instance built on the official DELFI open data. It allows CORS, so the
 * browser calls it directly, without a proxy.
 *
 * Usage policy (https://transitous.org/api/): non-commercial open-source use,
 * a visible link to the data sources and contact information in the app.
 */
const BASE_URL = 'https://api.transitous.org/api';

/** Transitous prefixes every stop ID with the dataset it comes from. */
const DATASET_PREFIX = 'de-DELFI_';

/** Bounding box (south-west, north-east) of the Würzburg area, as `lat,lon`. */
const AREA_MIN = '49.60,9.70';
const AREA_MAX = '49.95,10.20';

/**
 * Number of departures requested per stop. Transitous also returns departures
 * of nearby stops it considers equivalent, which are filtered out again. At
 * hubs like the main station only about a third of the answer is the stop's
 * own departures, hence the generous number.
 */
const DEPARTURE_COUNT = 80;

/** Maximum number of stop search results. */
const SEARCH_RESULT_COUNT = 25;

/** MOTIS modes mapped to the transport type names the UI knows. */
const TRANSPORT_TYPES: Record<string, string> = {
  BUS: 'Bus',
  TRAM: 'Tram',
  SUBURBAN: 'SBahn',
  SUBWAY: 'UBahn',
  REGIONAL_RAIL: 'RegionalBahn',
  REGIONAL_FAST_RAIL: 'RegionalBahn',
};

const transportType = (mode: string): string => TRANSPORT_TYPES[mode] ?? mode;

/**
 * Stop IDs saved before the switch to Transitous are global stop IDs without a
 * dataset prefix (e.g. `de:09663:308`). Transitous only knows platform IDs
 * (e.g. `de-DELFI_de:09663:308:0:11`).
 */
const isLegacyStopId = (stopId: string): boolean => !stopId.includes('_');

async function getJson<T>(url: string, what: string): Promise<T> {
  const response = await fetch(url);
  throwIfProviderBlocked(response, 'wue');
  if (!response.ok) {
    throw new Error(`Failed to ${what}: ${response.status} ${response.statusText}`);
  }
  return (await response.json()) as T;
}

/**
 * `de-DELFI_de:09663:308:0:11` → `de-DELFI_de:09663:308`: the stop without the
 * platform part. Some stops (mostly rail stations) only exist without it.
 */
const stationKey = (id: string): string => id.split(':').slice(0, 3).join(':');

/** All stops of the Würzburg area; loaded once, for the stop search and to convert legacy IDs. */
let areaStops: Promise<TransitousPlace[]> | null = null;

function loadAreaStops(): Promise<TransitousPlace[]> {
  if (!areaStops) {
    areaStops = getJson<TransitousPlace[]>(
      `${BASE_URL}/v6/map/stops?min=${AREA_MIN}&max=${AREA_MAX}`,
      'load Würzburg stops',
    ).catch((error: unknown) => {
      // Don't cache a failure; the next call tries again.
      areaStops = null;
      throw error;
    });
  }
  return areaStops;
}

const resolvedStopIds = new Map<string, string>();

/**
 * Convert a stop ID of the previous provider into a Transitous stop ID. IDs
 * that already are Transitous IDs are returned unchanged.
 *
 * Most stops have one Transitous ID per platform. Any of them returns the
 * departures of the whole stop, so the first one (in sort order) is used. Some
 * stops only have an ID without a platform part; that one is preferred.
 *
 * @throws StopNotFoundError if Transitous has no stop for the legacy ID.
 */
export async function resolveWuerzburgStopId(stopId: string): Promise<string> {
  if (!isLegacyStopId(stopId)) return stopId;

  const known = resolvedStopIds.get(stopId);
  if (known) return known;

  const exactId = `${DATASET_PREFIX}${stopId}`;
  const candidates = (await loadAreaStops())
    .map((stop) => stop.stopId ?? '')
    .filter((id) => id === exactId || id.startsWith(`${exactId}:`))
    // The exact ID is a prefix of all others, so it sorts first.
    .sort();

  if (candidates.length === 0) {
    throw new StopNotFoundError('wue', stopId);
  }

  resolvedStopIds.set(stopId, candidates[0]);
  return candidates[0];
}

/** Forget converted stop IDs and the cached stop list. Only for tests. */
export function resetWuerzburgStopIdCache(): void {
  areaStops = null;
  resolvedStopIds.clear();
}

/**
 * Fetch from an endpoint that takes a `stopId`. Legacy IDs are converted
 * first; HTTP 404 means the provider does not know the stop.
 */
async function getJsonForStop<T>(path: string, stopId: string, what: string): Promise<{ id: string; data: T }> {
  const id = await resolveWuerzburgStopId(stopId);
  const separator = path.includes('?') ? '&' : '?';
  const response = await fetch(`${BASE_URL}${path}${separator}stopId=${encodeURIComponent(id)}`);
  throwIfProviderBlocked(response, 'wue');
  if (response.status === 404) {
    throw new StopNotFoundError('wue', stopId);
  }
  if (!response.ok) {
    throw new Error(`Failed to ${what} for stopId ${stopId}: ${response.status} ${response.statusText}`);
  }
  return { id, data: (await response.json()) as T };
}

export async function fetchWuerzburgDepartures(stopId: string): Promise<Departure[]> {
  try {
    const { id, data } = await getJsonForStop<TransitousStopTimesResponse>(
      `/v6/stoptimes?n=${DEPARTURE_COUNT}`,
      stopId,
      'fetch Würzburg departures',
    );

    if (!Array.isArray(data.stopTimes)) {
      loggers.api.error('Invalid response structure', { data });
      return [];
    }

    const station = stationKey(id);

    return data.stopTimes
      // Transitous adds departures of nearby stops with a similar name and of
      // the same stop in other datasets (which would be duplicates).
      .filter((event) => event.place.stopId !== undefined && stationKey(event.place.stopId) === station)
      // Cancelled trips and skipped stops don't depart here.
      .filter((event) => !event.cancelled && !event.tripCancelled && !event.place.cancelled)
      .filter((event) => event.place.scheduledDeparture ?? event.place.departure)
      .map((event) => {
        const scheduledDeparture = new Date((event.place.scheduledDeparture ?? event.place.departure) as string);
        const actualDeparture = event.realTime && event.place.departure ? new Date(event.place.departure) : null;

        let delayMinutes: number | null = null;
        if (actualDeparture) {
          delayMinutes = Math.round((actualDeparture.getTime() - scheduledDeparture.getTime()) / 60000);
          if (delayMinutes === 0) {
            delayMinutes = null;
          }
        }

        return {
          // Trip ID plus timestamp, so the same trip on another day stays unique.
          id: `wue-${event.tripId}-${scheduledDeparture.getTime()}`,
          line: event.displayName || event.routeShortName || '',
          direction: event.headsign ?? '',
          scheduledDeparture,
          actualDeparture,
          delayMinutes,
          platform: event.place.track || event.place.scheduledTrack || null,
          transportType: transportType(event.mode),
          notifications: [],
        };
      });
  } catch (error) {
    loggers.api.error('Error fetching Würzburg departures', { stopId }, error as Error);
    // Rethrow the error to let the component handle it
    throw error;
  }
}

/** "Würzburg, Sanderring" / "Wü Sanderring" → "Sanderring". */
const shortStopName = (name: string): string => name.replace(/^(Würzburg,?|Würzb\.?|Wü)\s+/, '');

/** Lower case, without diacritics and punctuation, "Hbf" spelled out. */
const normalize = (text: string): string =>
  text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bhbf\b/g, 'hauptbahnhof')
    .trim();

/** The stops of the area, one entry per stop instead of one per platform. */
function groupByStation(places: TransitousPlace[]): BasicStop[] {
  const stations = new Map<string, { ids: string[]; names: Map<string, number> }>();
  for (const place of places) {
    // Other datasets (ride sharing, long-distance operators) duplicate DELFI stops.
    if (!place.stopId?.startsWith(DATASET_PREFIX)) continue;
    const key = stationKey(place.stopId);
    const station = stations.get(key) ?? { ids: [], names: new Map<string, number>() };
    station.ids.push(place.stopId);
    station.names.set(place.name, (station.names.get(place.name) ?? 0) + 1);
    stations.set(key, station);
  }

  return [...stations.values()].map(({ ids, names }) => {
    // Platforms of one stop can carry different names; use the most common one.
    const longName = [...names.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de'))[0][0];
    return { id: ids.sort()[0], name: shortStopName(longName), city: 'wue', longName };
  });
}

/**
 * Search stops by name in the stop list of the Würzburg area. The Transitous
 * geocoder is not used: it ranks matches from all of Europe before applying
 * the bounding box, so short queries return nothing for a single region.
 */
export async function stopFinderWuerzburg(query: string): Promise<BasicStop[]> {
  try {
    const words = normalize(query).split(' ').filter(Boolean);
    if (words.length === 0) return [];
    const normalizedQuery = words.join(' ');

    return groupByStation(await loadAreaStops())
      .map((stop) => ({ stop, long: normalize(stop.longName), short: normalize(stop.name) }))
      .filter(({ long }) => words.every((word) => long.includes(word)))
      // Exact names first, then names starting with the query, then alphabetically.
      .sort((a, b) =>
        Number(b.short === normalizedQuery) - Number(a.short === normalizedQuery)
        || Number(b.short.startsWith(normalizedQuery)) - Number(a.short.startsWith(normalizedQuery))
        || a.stop.name.localeCompare(b.stop.name, 'de', { numeric: true }))
      .slice(0, SEARCH_RESULT_COUNT)
      .map(({ stop }) => stop);
  } catch (error) {
    loggers.api.error('Error searching Würzburg stops', { query }, error as Error);
    throw error;
  }
}

export async function linesForStop(stopId: string): Promise<Line[]> {
  try {
    const { data } = await getJsonForStop<TransitousStopResponse>('/v6/stop', stopId, 'fetch lines');

    // Transitous returns one route per variant of a line (and per mode, e.g. a
    // bus line that also runs on demand); keep one entry per line name.
    const lines = new Map<string, Line>();
    for (const route of data.routes ?? []) {
      const name = route.routeShortName || route.routeLongName || '';
      if (name === '' || lines.has(name)) continue;
      // Transitous lists lines per stop without a direction.
      lines.set(name, { name, direction: '', type: transportType(route.mode) });
    }

    return [...lines.values()]
      .sort((a, b) => a.name.localeCompare(b.name, 'de', { numeric: true }));
  } catch (error) {
    loggers.api.error('Error fetching Würzburg lines', { stopId }, error as Error);
    throw error;
  }
}
