export const appConfig = {
  name: "Bloodzy Mobile",
  emergencyColor: "#DC2626",
  storageKeys: {
    authSession: "bloodzy.auth.session",
  },
} as const;

function requireEnvValue(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const env = {
  supabaseUrl: requireEnvValue("EXPO_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey:
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? requireEnvValue("EXPO_PUBLIC_SUPABASE_ANON_KEY"),
} as const;