import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { AppLanguage } from '@/domain/types';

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

export async function setupNotificationChannel(
  lang: AppLanguage = 'es'
): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      const androidImportanceHigh =
        (Notifications as { AndroidImportance?: { HIGH: number } }).AndroidImportance?.HIGH ?? 4;
      await Notifications.setNotificationChannelAsync(REST_TIMER_CHANNEL_ID, {
        name: lang === 'en' ? 'Rest timer' : 'Temporizador de descanso',
        importance: androidImportanceHigh,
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
  options: { sound: boolean; exerciseLabel?: string | null; lang?: AppLanguage }
): Promise<string | null> {
  const isEn = options.lang === 'en';
  try {
    const seconds = Math.max(1, Math.ceil((restEndsAt - Date.now()) / 1000));
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: isEn ? 'Rest finished' : 'Descanso terminado',
        body: options.exerciseLabel
          ? isEn
            ? `Ready for the next set of ${options.exerciseLabel}`
            : `Listo para la siguiente serie de ${options.exerciseLabel}`
          : isEn
            ? 'Time to continue with your next set.'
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
