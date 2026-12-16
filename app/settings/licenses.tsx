import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from '@/i18n/useTranslation';

export default function LicensesScreen() {
  const router = useRouter();
  const { lang, t } = useTranslation();
  const isEn = lang === 'en';
  const licenses = [
    {
      name: 'Expo & Expo Router / SQLite / Notifications / Haptics',
      license: 'MIT License',
      note: isEn
        ? 'Cross-platform mobile framework and local native modules.'
        : 'Framework móvil multiplataforma y módulos nativos locales.',
    },
    {
      name: 'React & React Native',
      license: 'MIT License',
      note: isEn ? 'Native user interface.' : 'Interfaz de usuario nativa.',
    },
    {
      name: 'react-native-body-highlighter (v3.2.0)',
      license: 'MIT License',
      note: isEn
        ? 'Interactive SVG anatomical map (Copyright 2022 ELABBASSI Hicham).'
        : 'Mapa anatómico interactivo SVG (Copyright 2022 ELABBASSI Hicham).',
    },
    {
      name: 'lucide-react-native',
      license: 'ISC / MIT License',
      note: isEn ? 'Interface iconography.' : 'Iconografía de interfaz.',
    },
    {
      name: 'Drizzle ORM & Zustand & NativeWind',
      license: 'Apache-2.0 / MIT License',
      note: isEn
        ? 'Typed local persistence, state management, and styling utilities.'
        : 'Persistencia local tipada, estado en memoria y utilidades de estilo.',
    },
    {
      name: t('licenses.catalogTitle'),
      license: isEn ? 'Original Clean-Room (MIT)' : 'Creación propia (Clean-Room)',
      note: t('licenses.catalogBody'),
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <View className="flex-row items-center gap-3 px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={lang === 'en' ? 'Go back' : 'Volver'}
          className="rounded-xl border border-zinc-800 bg-zinc-900 p-2"
        >
          <ArrowLeft color="#A1A1AA" size={20} />
        </Pressable>
        <Text className="text-xl font-bold text-zinc-50">
          {t('licenses.title')}
        </Text>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ gap: 10, paddingBottom: 32 }}>
        {licenses.map((item) => (
          <View
            key={item.name}
            className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
          >
            <Text className="text-base font-bold text-zinc-100">{item.name}</Text>
            <Text className="mt-0.5 text-xs font-semibold text-emerald-400">
              {item.license}
            </Text>
            <Text className="mt-1 text-xs text-zinc-300">{item.note}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
