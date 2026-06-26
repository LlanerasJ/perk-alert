import React, { useState } from 'react';
import { Alert, Button, StyleSheet, Text, View } from 'react-native';
import { initNotifications } from '../services/notifications';
import { startGeofencing } from '../services/geofencing';

interface Props {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: Props) {
  const [requesting, setRequesting] = useState(false);

  async function handleEnable() {
    setRequesting(true);
    try {
      await initNotifications();
      const result = await startGeofencing();
      if (!result.ok && result.reason === 'expo-go') {
        Alert.alert(
          'Testing in Expo Go',
          'Background reward alerts need a development build. The rest of the app works here — you can still browse nearby rewards.',
        );
      } else if (!result.ok && result.reason === 'permission-denied') {
        Alert.alert(
          'Location permission needed',
          'PerkAlert needs "Always" location access to alert you at reward restaurants. You can enable it later in Settings.',
        );
      }
      onComplete();
    } catch (err) {
      Alert.alert(
        'Could not enable PerkAlert',
        err instanceof Error ? err.message : 'Unknown error',
      );
    } finally {
      setRequesting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to PerkAlert</Text>
      <Text style={styles.body}>
        PerkAlert reminds you to open the app when you arrive at a restaurant
        with a rewards program, even when the app is closed. To do this, it
        needs background ("Always") location access and notification
        permission.
      </Text>
      <Text style={styles.body}>
        Your location is only used on your device to check nearby restaurants
        against our rewards database — it is never sent to a server.
      </Text>
      <Button
        title={requesting ? 'Enabling…' : 'Enable PerkAlert'}
        onPress={handleEnable}
        disabled={requesting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', gap: 16 },
  title: { fontSize: 24, fontWeight: '700' },
  body: { fontSize: 15, color: '#444' },
});
