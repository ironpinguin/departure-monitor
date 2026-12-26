/**
 * Subset of the Transitous (MOTIS 2) API responses used for Würzburg.
 * Full schema: https://github.com/motis-project/motis/blob/master/openapi.yaml
 */

/** A stop as returned inside stop times, by `/map/stops` and by `/stop`. */
export interface TransitousPlace {
  name: string;
  /** Dataset-prefixed platform ID, e.g. `de-DELFI_de:09663:308:0:11`. */
  stopId?: string;
  lat: number;
  lon: number;
  /** ISO 8601 timestamps (UTC). `departure` includes real-time, if available. */
  departure?: string;
  scheduledDeparture?: string;
  /** Platform / bay, if known. */
  track?: string;
  scheduledTrack?: string;
  /** This stop is skipped by the trip. */
  cancelled?: boolean;
}

/** One departure in a `/stoptimes` response. */
export interface TransitousStopTime {
  place: TransitousPlace;
  /** MOTIS mode, e.g. `BUS`, `TRAM`, `REGIONAL_RAIL`. */
  mode: string;
  /** Whether `place.departure` is based on real-time data. */
  realTime: boolean;
  headsign?: string;
  tripId: string;
  routeShortName?: string;
  displayName?: string;
  cancelled?: boolean;
  tripCancelled?: boolean;
}

export interface TransitousStopTimesResponse {
  stopTimes?: TransitousStopTime[];
}

/** One line in a `/stop` response. */
export interface TransitousRoute {
  routeShortName?: string;
  routeLongName?: string;
  mode: string;
}

export interface TransitousStopResponse {
  routes?: TransitousRoute[];
}
