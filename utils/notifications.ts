import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function requestAndScheduleNudge(hour = 20, minute = 0): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return false;

  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Time for your daily nudge 🔥",
      body: "Don't break your streak! Your challenge is waiting.",
      sound: false,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });

  return true;
}

export async function cancelNudgeNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
