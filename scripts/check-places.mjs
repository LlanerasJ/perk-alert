// Verifies your Google Places API (New) key works and returns restaurants.
// Run with:  npm run check:places
// Uses a fixed test location (Times Square, NYC) so it works from anywhere.
const key = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

if (!key || key.includes('your-')) {
  console.error(
    '\n❌ EXPO_PUBLIC_GOOGLE_PLACES_API_KEY is not set in .env\n',
  );
  process.exit(1);
}

if (key.startsWith('AIza') === false) {
  console.warn(
    '\n⚠️  Heads up: Google Maps Platform keys normally start with "AIza".\n' +
      `   Yours starts with "${key.slice(0, 4)}" — if the call below fails, the key is likely wrong.\n`,
  );
}

const res = await fetch('https://places.googleapis.com/v1/places:searchNearby', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Goog-Api-Key': key,
    'X-Goog-FieldMask': 'places.displayName,places.formattedAddress',
  },
  body: JSON.stringify({
    includedTypes: ['restaurant'],
    maxResultCount: 5,
    locationRestriction: {
      circle: {
        center: { latitude: 40.758, longitude: -73.9855 },
        radius: 1000,
      },
    },
  }),
});

const data = await res.json();

if (!res.ok || data.error) {
  console.error('\n❌ Places API rejected the request:');
  console.error(`   HTTP ${res.status} — ${data.error?.status ?? ''}`);
  console.error(`   ${data.error?.message ?? JSON.stringify(data)}`);
  console.error(
    '\n   Common causes: billing not enabled, "Places API (New)" not enabled,\n' +
      '   or the key has API/application restrictions that block this call.\n',
  );
  process.exit(1);
}

const names = (data.places ?? []).map(p => p.displayName?.text).filter(Boolean);
console.log(`\n✅ Places API works. ${names.length} restaurants near test point:`);
console.log('   ' + names.join(', ') + '\n');
