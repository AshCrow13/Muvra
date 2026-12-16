import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const REST_TIMER_CHANNEL_ID = 'rest-timer';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function setupNotificationChannel(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(REST_TIMER_CHANNEL_ID, {
        name: 'Temporizador de descanso',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 250, 150, 250],
      });
    }
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleRestNotification(
  restEndsAt: number,
  options: { sound: boolean; exerciseLabel?: string | null }
): Promise<string | null> {
  try {
    const seconds = Math.max(1, Math.ceil((restEndsAt - Date.now()) / 1000));
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Descanso terminado',
        body: options.exerciseLabel
          ? `Listo para la siguiente serie de ${options.exerciseLabel}`
          : 'Es momento de continuar con tu siguiente serie.',
        sound: options.sound ? 'default' : undefined,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        channelId: Platform.OS === 'android' ? REST_TIMER_CHANNEL_ID : undefined,
      },
    });
    return id;
  } catch {
    return null;
  }
}

export async function cancelRestNotification(id: string | null): Promise<void> {
  if (!id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // Ignorar si ya fue disparada o cancelada por el SO.
  }
}
