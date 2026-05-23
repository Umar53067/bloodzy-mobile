import { supabase } from "./supabase";
import type { DonorRecord } from "../types/database";

export interface SignUpDonorParams {
  name: string;
  phone: string;
  bloodGroup: string;
  age: number;
  gender: string;
  city: string;
  latitude?: number;
  longitude?: number;
}

/**
 * Fetch a donor's profile from the 'donors' table by user_id
 */
export async function fetchDonorProfile(userId: string): Promise<DonorRecord | null> {
  const { data, error } = await supabase
    .from("donors")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      // PGRST116 means no row was found, which is fine if profile isn't created yet
      return null;
    }
    throw new Error(error.message);
  }

  return data as DonorRecord;
}

/**
 * Create a new donor profile in the 'donors' table
 */
export async function createDonorProfile(
  userId: string,
  params: SignUpDonorParams
): Promise<DonorRecord> {
  let locationString: string | null = null;
  
  if (params.latitude !== undefined && params.longitude !== undefined) {
    locationString = JSON.stringify({
      type: "Point",
      coordinates: [params.longitude, params.latitude],
    });
  }

  const { data, error } = await supabase
    .from("donors")
    .insert({
      user_id: userId,
      name: params.name,
      phone: params.phone,
      blood_group: params.bloodGroup,
      age: params.age,
      gender: params.gender,
      city: params.city,
      available: true,
      location: locationString,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as DonorRecord;
}

/**
 * Update an existing donor profile
 */
export async function updateDonorProfile(
  userId: string,
  updates: Partial<Omit<DonorRecord, "id" | "user_id" | "created_at">>
): Promise<DonorRecord> {
  const { data, error } = await supabase
    .from("donors")
    .update(updates)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as DonorRecord;
}
