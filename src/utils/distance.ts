/**
 * Calculates the great-circle distance between two points on the Earth's surface
 * using the Haversine formula, returning the distance in kilometers.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's mean radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
      
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance;
}

/**
 * Parses a GeoJSON location VARCHAR string from Supabase and extracts coordinates.
 * Expected format: '{"type":"Point","coordinates":[longitude, latitude]}'
 * Or simply: '{"coordinates":[longitude, latitude]}'
 */
export function parseGeoJSONLocation(
  locationString: string | null
): { latitude: number; longitude: number } | null {
  if (!locationString) return null;
  try {
    const parsed = JSON.parse(locationString);
    const coords = parsed.coordinates || parsed.location?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
      return {
        longitude: coords[0],
        latitude: coords[1],
      };
    }
  } catch (e) {
    // String is not JSON, might be a comma-separated format
    try {
      const parts = locationString.split(",");
      if (parts.length >= 2) {
        const lat = parseFloat(parts[0].trim());
        const lng = parseFloat(parts[1].trim());
        if (!isNaN(lat) && !isNaN(lng)) {
          return { latitude: lat, longitude: lng };
        }
      }
    } catch (_) {}
  }
  return null;
}
