export const REST_TIMER_CHANNEL_ID = 'rest-timer';

export async function setupNotificationChannel(): Promise<boolean> {
  return false;
}

export async function scheduleRestNotification(): Promise<string | null> {
  return null;
}

export async function cancelRestNotification(): Promise<void> {
  return;
}
