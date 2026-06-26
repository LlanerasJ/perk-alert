import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { notifyNearRewardChain } from './notifications';

// Name of the background geofencing task. Must match the name passed to
// Location.startGeofencingAsync.
export const GEOFENCE_TASK = 'perkalert-geofence-task';

// Expo geofence regions only carry an identifier (no custom extras), so we
// encode the chain name into the identifier and decode it here.
const ID_SEPARATOR = '::';

export function encodeGeofenceId(placeId: string, chainName: string): string {
  return `${placeId}${ID_SEPARATOR}${chainName}`;
}

function decodeChainName(identifier: string): string {
  const idx = identifier.indexOf(ID_SEPARATOR);
  return idx === -1 ? identifier : identifier.slice(idx + ID_SEPARATOR.length);
}

interface GeofenceTaskData {
  eventType: Location.GeofencingEventType;
  region: Location.LocationRegion;
}

// Registered at module load (imported from index.ts) so the OS can invoke it
// even when the app is backgrounded or closed.
TaskManager.defineTask(GEOFENCE_TASK, async ({ data, error }) => {
  if (error) {
    console.warn('Geofence task error', error);
    return;
  }
  const { eventType, region } = data as GeofenceTaskData;
  if (eventType === Location.GeofencingEventType.Enter && region.identifier) {
    try {
      await notifyNearRewardChain(decodeChainName(region.identifier));
    } catch (err) {
      console.warn('Failed to send notification', err);
    }
  }
});
