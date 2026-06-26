import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function initNotifications(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function notifyNearRewardChain(chainName: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'PerkAlert',
      body: `You're near ${chainName}, which has rewards — open PerkAlert!`,
    },
    trigger: null, // deliver immediately
  });
}
