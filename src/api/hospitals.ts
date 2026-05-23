import { supabase } from "./supabase";
import type { HospitalRecord } from "../types/database";

/**
 * Fetch hospitals list with optional filtering by city or features
 */
export async function getHospitals(
  city?: string,
  bloodBankOnly?: boolean,
  emergencyOnly?: boolean
): Promise<HospitalRecord[]> {
  let query = supabase.from("hospitals").select("*");

  if (city) {
    query = query.ilike("city", `%${city}%`);
  }
  if (bloodBankOnly) {
    query = query.eq("blood_bank", true);
  }
  if (emergencyOnly) {
    query = query.eq("emergency_24h", true);
  }

  // Primary ordering by verification status, then city
  const { data, error } = await query
    .order("verified", { ascending: false })
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data as HospitalRecord[];
}

/**
 * Fetch detailed hospital info by ID
 */
export async function getHospitalById(id: number): Promise<HospitalRecord> {
  const { data, error } = await supabase
    .from("hospitals")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as HospitalRecord;
}
