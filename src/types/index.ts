export interface RewardChain {
  id: string;
  name: string;
  logoUrl: string | null;
  notes: string | null;
}

export interface NearbyPlace {
  placeId: string;
  name: string;
  lat: number;
  lng: number;
  address: string | null;
}

export interface MatchedPlace extends NearbyPlace {
  chain: RewardChain;
}

export interface GeofenceRegion {
  identifier: string;
  latitude: number;
  longitude: number;
  radius: number;
  chainName: string;
}
