import { useRouter } from 'expo-router';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from '@/i18n/useTranslation';

export default function PrivacyScreen() {
  const router = useRouter();
  const { lang, t } = useTranslation();
  const sections = [
    { title: t('privacy.sec1Title'), body: t('privacy.sec1Body') },
    { title: t('privacy.sec2Title'), body: t('privacy.sec2Body') },
    { title: t('privacy.sec3Title'), body: t('privacy.sec3Body') },
    { title: t('privacy.sec4Title'), body: t('privacy.sec4Body') },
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
          {t('privacy.title')}
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ gap: 10, paddingBottom: 32 }}
      >
        <View className="flex-row items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <ShieldCheck color="#10B981" size={20} />
          <Text className="flex-1 text-xs font-semibold leading-4 text-emerald-300">
            {t('privacy.badge')}
          </Text>
        </View>

        {sections.map((sec) => (
          <View
            key={sec.title}
            className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
          >
            <Text className="text-sm font-bold text-emerald-400">
              {sec.title}
            </Text>
            <Text className="mt-1.5 text-xs leading-5 text-zinc-300">
              {sec.body}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
