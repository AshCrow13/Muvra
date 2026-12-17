import '../global.css';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { useDatabaseBootstrap } from '@/db/bootstrap';
import { useTranslation } from '@/i18n/useTranslation';
import { useRestTimerStore } from '@/store/restTimerStore';

SplashScreen.preventAutoHideAsync().catch(() => {});

export function ErrorBoundary({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  return (
    <View className="flex-1 items-center justify-center bg-zinc-950 px-6">
      <Text className="mb-2 text-center text-lg font-bold text-red-400">
        Unexpected Error
      </Text>
      <Text className="mb-5 text-center text-sm text-zinc-300">
        {error?.message || 'Something went wrong while rendering this screen.'}
      </Text>
      <Pressable
        onPress={retry}
        className="rounded-xl bg-emerald-500 px-5 py-3"
      >
        <Text className="font-semibold text-zinc-950">Retry</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const { ready, error } = useDatabaseBootstrap();
  const { t } = useTranslation();
  const syncNow = useRestTimerStore((s) => s.syncNow);

  useEffect(() => {
    if (ready || error) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready, error]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncNow();
      }
    });
    return () => sub.remove();
  }, [syncNow]);

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-zinc-950 px-6">
        <Text className="text-center text-base font-bold text-red-400">
          {t('app.dbError', { error })}
        </Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-zinc-950">
        <Text className="text-base font-semibold text-zinc-200">
          {t('app.loadingOffline')}
        </Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#09090B' },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="workout/[sessionId]"
          options={{ presentation: 'fullScreenModal' }}
        />
        <Stack.Screen name="routine/[id]" />
        <Stack.Screen name="plans/index" />
        <Stack.Screen name="exercise/[id]" />
        <Stack.Screen name="settings/licenses" />
        <Stack.Screen name="settings/privacy" />
      </Stack>
    </>
  );
}
