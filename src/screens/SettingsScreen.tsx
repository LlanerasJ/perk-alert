import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { startGeofencing, stopGeofencing } from '../services/geofencing';

export default function SettingsScreen() {
  const [enabled, setEnabled] = useState(true);

  async function toggle(value: boolean) {
    setEnabled(value);
    try {
      if (value) {
        const result = await startGeofencing();
        if (!result.ok) {
          setEnabled(false);
          Alert.alert(
            'Alerts not enabled',
            result.reason === 'expo-go'
              ? 'Background alerts need a development build (not Expo Go).'
              : 'Location permission is required to enable alerts.',
          );
        }
      } else {
        await stopGeofencing();
      }
    } catch (err) {
      setEnabled(!value);
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'Unknown error',
      );
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>Reward alerts</Text>
        <Switch value={enabled} onValueChange={toggle} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  label: { fontSize: 16 },
});
