import { supabase } from "./supabase";
import type { BloodRequestRecord } from "../types/database";

export interface CreateBloodRequestParams {
  patientName: string;
  bloodGroup: string;
  units: number;
  hospital: string;
  city: string;
  urgency: "urgent" | "critical" | "standard";
  description?: string;
  contactPhone: string;
  contactEmail?: string;
}

/**
 * Fetch all active blood requests, sorted by urgency and creation date
 */
export async function getBloodRequests(city?: string, bloodGroup?: string): Promise<BloodRequestRecord[]> {
  let query = supabase
    .from("blood_requests")
    .select("*")
    .neq("status", "fulfilled"); // Don't show already solved cases in default stream

  if (city) {
    query = query.ilike("city", `%${city}%`);
  }
  if (bloodGroup) {
    query = query.eq("blood_group", bloodGroup);
  }

  const { data, error } = await query.order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as BloodRequestRecord[];
}

/**
 * Fetch detailed request info by ID
 */
export async function getBloodRequestById(id: number): Promise<BloodRequestRecord> {
  const { data, error } = await supabase
    .from("blood_requests")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as BloodRequestRecord;
}

/**
 * Broadcast an urgent blood request
 */
export async function createBloodRequest(
  params: CreateBloodRequestParams,
  userId?: string | null
): Promise<BloodRequestRecord> {
  const payload = {
    user_id: userId || null,
    patient_name: params.patientName,
    blood_group: params.bloodGroup,
    units: params.units,
    hospital: params.hospital,
    city: params.city,
    urgency: params.urgency,
    status: "pending",
    description: params.description || null,
    contact_phone: params.contactPhone,
    contact_email: params.contactEmail || null,
  };

  const { data, error } = await supabase
    .from("blood_requests")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as BloodRequestRecord;
}

/**
 * Mark a blood request as solved / fulfilled
 */
export async function fulfillBloodRequest(id: number): Promise<BloodRequestRecord> {
  const { data, error } = await supabase
    .from("blood_requests")
    .update({
      status: "fulfilled",
      fulfilled_date: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as BloodRequestRecord;
}
