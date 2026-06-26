import { GOOGLE_PLACES_API_KEY, NEARBY_SEARCH_RADIUS_METERS } from '../config';
import { getRewardChains } from './rewardsApi';
import type { MatchedPlace, RewardChain } from '../types';

// Places API (New) — Text Search response shape.
// https://developers.google.com/maps/documentation/places/web-service/text-search
interface PlacesTextSearchResponse {
  places?: Array<{
    id: string;
    displayName?: { text: string };
    formattedAddress?: string;
    location?: { latitude: number; longitude: number };
  }>;
  error?: { message: string; status: string };
}

function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Haversine distance in meters. Text Search biases toward a point but can
// return results outside the radius, so we filter precisely.
function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Finds nearby locations of a single reward chain via Text Search, then keeps
// only results whose name actually matches the chain and fall within radius.
async function findChainLocations(
  chain: RewardChain,
  lat: number,
  lng: number,
): Promise<MatchedPlace[]> {
  const response = await fetch(
    'https://places.googleapis.com/v1/places:searchText',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_PLACES_API_KEY,
        // Only request fields we use, to minimize cost (Places New bills by field).
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.location',
      },
      body: JSON.stringify({
        textQuery: chain.name,
        maxResultCount: 5,
        locationBias: {
          circle: {
            center: { latitude: lat, longitude: lng },
            radius: NEARBY_SEARCH_RADIUS_METERS,
          },
        },
      }),
    },
  );

  const data: PlacesTextSearchResponse = await response.json();

  if (!response.ok || data.error) {
    throw new Error(
      `Places API error: ${data.error?.status ?? response.status} ${
        data.error?.message ?? ''
      }`.trim(),
    );
  }

  const chainKey = normalizeName(chain.name);

  return (data.places ?? [])
    .filter(p => {
      const loc = p.location;
      if (!loc) return false;
      // Text Search can return loosely related places; require a name match.
      if (!normalizeName(p.displayName?.text ?? '').includes(chainKey)) {
        return false;
      }
      return (
        distanceMeters(lat, lng, loc.latitude, loc.longitude) <=
        NEARBY_SEARCH_RADIUS_METERS
      );
    })
    .map(p => ({
      placeId: p.id,
      name: p.displayName?.text ?? chain.name,
      lat: p.location!.latitude,
      lng: p.location!.longitude,
      address: p.formattedAddress ?? null,
      chain,
    }));
}

// Returns nearby locations of every reward chain, deduped by place id.
export async function findRewardChainMatches(
  lat: number,
  lng: number,
): Promise<MatchedPlace[]> {
  const chains = await getRewardChains();

  const perChain = await Promise.all(
    chains.map(chain =>
      findChainLocations(chain, lat, lng).catch(err => {
        console.warn(`Places lookup failed for ${chain.name}`, err);
        return [] as MatchedPlace[];
      }),
    ),
  );

  const seen = new Set<string>();
  const matches: MatchedPlace[] = [];
  for (const locations of perChain) {
    for (const match of locations) {
      if (!seen.has(match.placeId)) {
        seen.add(match.placeId);
        matches.push(match);
      }
    }
  }
  return matches;
}
