import { supabase } from "./supabase";
import type { DonorRecord } from "../types/database";
import { calculateHaversineDistance, parseGeoJSONLocation } from "../utils/distance";

export interface SearchDonorsParams {
  bloodGroup?: string | null;
  city?: string | null;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
}

export interface DonorWithDistance extends DonorRecord {
  distance_km?: number;
}

/**
 * Fetch all available donors in a specific city/group
 */
export async function getDonors(
  bloodGroup?: string,
  city?: string
): Promise<DonorRecord[]> {
  let query = supabase.from("donors").select("*").eq("available", true);

  if (bloodGroup) {
    query = query.eq("blood_group", bloodGroup);
  }
  if (city) {
    query = query.ilike("city", `%${city}%`);
  }

  const { data, error } = await query.order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as DonorRecord[];
}

/**
 * Fetch detailed donor info by ID
 */
export async function getDonorById(id: number): Promise<DonorRecord> {
  const { data, error } = await supabase
    .from("donors")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as DonorRecord;
}

/**
 * Advanced Proximity Search: Uses Supabase database RPC or client-side geofencing backup
 */
export async function searchDonors(
  params: SearchDonorsParams
): Promise<DonorWithDistance[]> {
  const { bloodGroup, city, latitude, longitude, radiusKm = 20 } = params;

  // If GPS coordinates are available, try using the RPC function first
  if (latitude !== undefined && longitude !== undefined) {
    try {
      const { data, error } = await supabase.rpc("search_donors_by_distance", {
        search_blood_group: bloodGroup || null,
        search_city: city || null,
        search_lat: latitude,
        search_lng: longitude,
        radius_km: radiusKm,
      });

      if (!error && data) {
        return data as DonorWithDistance[];
      }
      
      console.warn("Supabase search_donors_by_distance RPC failed, falling back to client-side geofencing:", error?.message);
    } catch (rpcErr) {
      console.warn("RPC fetch error, starting client-side distance computing:", rpcErr);
    }

    // CLIENT-SIDE FALLBACK GEOFENCING:
    // 1. Fetch available donors from matching city or blood group
    let query = supabase.from("donors").select("*").eq("available", true);
    if (bloodGroup) {
      query = query.eq("blood_group", bloodGroup);
    }
    if (city) {
      query = query.ilike("city", `%${city}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    // 2. Perform Haversine math and filter by radius
    const results = (data as DonorRecord[])
      .map((donor) => {
        const coords = parseGeoJSONLocation(donor.location);
        if (!coords) return { ...donor, distance_km: undefined };

        const distance = calculateHaversineDistance(
          latitude,
          longitude,
          coords.latitude,
          coords.longitude
        );

        return {
          ...donor,
          distance_km: parseFloat(distance.toFixed(2)),
        };
      })
      .filter((d) => d.distance_km !== undefined && d.distance_km <= radiusKm)
      .sort((a, b) => (a.distance_km || 0) - (b.distance_km || 0));

    return results as DonorWithDistance[];
  }

  // If no GPS coordinates, just perform standard string-based lookup
  const data = await getDonors(bloodGroup || undefined, city || undefined);
  return data.map((d) => ({ ...d, distance_km: undefined }));
}
