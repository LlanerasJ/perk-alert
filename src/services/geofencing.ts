import * as Location from 'expo-location';
import { GEOFENCE_RADIUS_METERS } from '../config';
import { findRewardChainMatches } from './places';
import { GEOFENCE_TASK, encodeGeofenceId } from './geofenceTask';
import { isExpoGo } from '../env';
import type { MatchedPlace } from '../types';

export type GeofenceStartResult =
  | { ok: true }
  | { ok: false; reason: 'expo-go' | 'permission-denied' };

async function buildRegions(
  lat: number,
  lng: number,
): Promise<Location.LocationRegion[]> {
  const matches: MatchedPlace[] = await findRewardChainMatches(lat, lng);
  return matches.map(match => ({
    identifier: encodeGeofenceId(match.placeId, match.chain.name),
    latitude: match.lat,
    longitude: match.lng,
    radius: GEOFENCE_RADIUS_METERS,
    notifyOnEnter: true,
    notifyOnExit: false,
  }));
}

/**
 * Requests location permissions and starts background geofencing around nearby
 * reward-program restaurants. In Expo Go this is a no-op (background tasks are
 * unsupported there) — use a development/EAS build to exercise the real flow.
 */
export async function startGeofencing(): Promise<GeofenceStartResult> {
  if (isExpoGo) {
    console.warn(
      'Background geofencing is not available in Expo Go. Build a dev client to test alerts.',
    );
    return { ok: false, reason: 'expo-go' };
  }

  const foreground = await Location.requestForegroundPermissionsAsync();
  if (foreground.status !== 'granted') {
    return { ok: false, reason: 'permission-denied' };
  }
  const background = await Location.requestBackgroundPermissionsAsync();
  if (background.status !== 'granted') {
    return { ok: false, reason: 'permission-denied' };
  }

  const current = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });
  const regions = await buildRegions(
    current.coords.latitude,
    current.coords.longitude,
  );

  // Restart with the freshest set of regions.
  if (await Location.hasStartedGeofencingAsync(GEOFENCE_TASK)) {
    await Location.stopGeofencingAsync(GEOFENCE_TASK);
  }
  if (regions.length > 0) {
    await Location.startGeofencingAsync(GEOFENCE_TASK, regions);
  }
  return { ok: true };
}

export async function stopGeofencing(): Promise<void> {
  if (isExpoGo) {
    return;
  }
  if (await Location.hasStartedGeofencingAsync(GEOFENCE_TASK)) {
    await Location.stopGeofencingAsync(GEOFENCE_TASK);
  }
}
