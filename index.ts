import { registerRootComponent } from 'expo';

// Registers the background geofencing task in the global scope so the OS can
// invoke it even when the app is backgrounded or closed. Must be imported
// before the app renders.
import './src/services/geofenceTask';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
