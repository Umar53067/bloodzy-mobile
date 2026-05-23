export interface DonorRecord {
  id: number;
  user_id: string;
  blood_group: string;
  age: number;
  gender: string;
  phone: string;
  city: string;
  available: boolean | null;
  last_donation: string | null;
  location: string | null;
  created_at: string | null;
  updated_at: string | null;
  name: string | null;
}

export interface BloodRequestRecord {
  id: number;
  user_id: string;
  patient_name: string;
  blood_group: string;
  units: number;
  hospital: string;
  city: string;
  urgency: string | null;
  status: string | null;
  description: string | null;
  contact_phone: string;
  contact_email: string;
  fulfilled_date: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface HospitalRecord {
  id: number;
  name: string;
  address: string;
  city: string;
  phone: string;
  email: string | null;
  blood_types: string | null;
  verified: boolean | null;
  emergency_24h: boolean | null;
  blood_bank: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface AppDatabase {
  public: {
    Tables: {
      donors: {
        Row: DonorRecord;
        Insert: Omit<DonorRecord, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<DonorRecord, "id">>;
      };
      blood_requests: {
        Row: BloodRequestRecord;
        Insert: Omit<BloodRequestRecord, "id" | "created_at" | "updated_at" | "fulfilled_date"> & {
          fulfilled_date?: string | null;
        };
        Update: Partial<Omit<BloodRequestRecord, "id">>;
      };
      hospitals: {
        Row: HospitalRecord;
        Insert: Omit<HospitalRecord, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<HospitalRecord, "id">>;
      };
    };
  };
}