function requireEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing required env var ${name}. Copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

// Expo inlines EXPO_PUBLIC_* vars from .env into the JS bundle at build time.
export const GOOGLE_PLACES_API_KEY = requireEnv(
  'EXPO_PUBLIC_GOOGLE_PLACES_API_KEY',
  process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY,
);
export const SUPABASE_URL = requireEnv(
  'EXPO_PUBLIC_SUPABASE_URL',
  process.env.EXPO_PUBLIC_SUPABASE_URL,
);
export const SUPABASE_ANON_KEY = requireEnv(
  'EXPO_PUBLIC_SUPABASE_ANON_KEY',
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
);

// Minimum distance (meters) the user must move before re-querying Places,
// to keep API usage/cost bounded.
export const PLACES_REQUERY_DISTANCE_METERS = 500;
export const NEARBY_SEARCH_RADIUS_METERS = 1000;
export const GEOFENCE_RADIUS_METERS = 150;
