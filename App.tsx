import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [onboarded, setOnboarded] = useState(false);

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <NavigationContainer>
        <Stack.Navigator initialRouteName={onboarded ? 'Home' : 'Onboarding'}>
          <Stack.Screen name="Onboarding" options={{ headerShown: false }}>
            {(
              props: NativeStackScreenProps<RootStackParamList, 'Onboarding'>,
            ) => (
              <OnboardingScreen
                onComplete={() => {
                  setOnboarded(true);
                  props.navigation.replace('Home');
                }}
              />
            )}
          </Stack.Screen>
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={({ navigation }) => ({
              title: 'PerkAlert',
              headerRight: () => (
                <HeaderButton
                  label="Settings"
                  onPress={() => navigation.navigate('Settings')}
                />
              ),
            })}
          />
          <Stack.Screen name="Settings" component={SettingsScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

import { Pressable, Text } from 'react-native';

function HeaderButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Text style={{ color: '#007aff', fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
}
