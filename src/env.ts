import Constants, { ExecutionEnvironment } from 'expo-constants';

// True when running inside the Expo Go sandbox app, which cannot run custom
// native background tasks (geofencing). Used to gracefully skip background
// registration so the rest of the UI still works for testing.
export const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
