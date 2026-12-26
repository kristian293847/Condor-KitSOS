export interface UtmCoordinate {
  zoneNumber: number;
  zoneLetter: string;
  easting: number;
  northing: number;
}

const UTM_LETTERS = 'CDEFGHJKLMNPQRSTUVWX';

/**
 * Conversión 100% offline de coordenadas WGS84 (lat, lon) a UTM.
 */
export function latLonToUtm(latitude: number, longitude: number): UtmCoordinate {
  const a = 6378137.0;
  const eccSquared = 0.00669438;
  const k0 = 0.9996;

  const latRad = (latitude * Math.PI) / 180;
  const lonRad = (longitude * Math.PI) / 180;

  const zoneNumber = Math.floor((longitude + 180) / 6) + 1;
  const lonOrigin = (zoneNumber - 1) * 6 - 180 + 3;
  const lonOriginRad = (lonOrigin * Math.PI) / 180;

  const eccPrimeSquared = eccSquared / (1 - eccSquared);
  const N = a / Math.sqrt(1 - eccSquared * Math.sin(latRad) * Math.sin(latRad));
  const T = Math.tan(latRad) * Math.tan(latRad);
  const C = eccPrimeSquared * Math.cos(latRad) * Math.cos(latRad);
  const A = Math.cos(latRad) * (lonRad - lonOriginRad);

  const M =
    a *
    ((1 - eccSquared / 4 - (3 * eccSquared ** 2) / 64 - (5 * eccSquared ** 3) / 256) * latRad -
      ((3 * eccSquared) / 8 + (3 * eccSquared ** 2) / 32 + (45 * eccSquared ** 3) / 1024) *
        Math.sin(2 * latRad) +
      ((15 * eccSquared ** 2) / 256 + (45 * eccSquared ** 3) / 1024) * Math.sin(4 * latRad) -
      ((35 * eccSquared ** 3) / 3072) * Math.sin(6 * latRad));

  const easting =
    k0 *
      N *
      (A +
        ((1 - T + C) * A ** 3) / 6 +
        ((5 - 18 * T + T * T + 72 * C - 58 * eccPrimeSquared) * A ** 5) / 120) +
    500000.0;

  let northing =
    k0 *
    (M +
      N *
        Math.tan(latRad) *
        ((A * A) / 2 +
          ((5 - T + 9 * C + 4 * C * C) * A ** 4) / 24 +
          ((61 - 58 * T + T * T + 600 * C - 330 * eccPrimeSquared) * A ** 6) / 720));

  if (latitude < 0) {
    northing += 10000000.0;
  }

  const letterIndex = Math.min(
    UTM_LETTERS.length - 1,
    Math.max(0, Math.floor((latitude + 80) / 8)),
  );

  return {
    zoneNumber,
    zoneLetter: UTM_LETTERS.charAt(letterIndex),
    easting: Math.round(easting),
    northing: Math.round(northing),
  };
}

export function distanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(meters: number, unitSystem: 'metric' | 'imperial'): string {
  if (unitSystem === 'imperial') {
    const feet = meters * 3.28084;
    if (feet >= 5280) {
      return `${(feet / 5280).toFixed(2)} mi`;
    }
    return `${Math.round(feet)} ft`;
  }
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
}

export function formatAltitude(
  meters: number | null,
  unitSystem: 'metric' | 'imperial',
): string {
  if (meters === null || Number.isNaN(meters)) {
    return '--';
  }
  if (unitSystem === 'imperial') {
    return `${Math.round(meters * 3.28084)} ft`;
  }
  return `${Math.round(meters)} m`;
}
