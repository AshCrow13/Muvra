import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Image, Pressable, Text, View } from 'react-native';
import { getExerciseImages } from '@/data/exerciseImages';
import type { MovementPattern } from '@/domain/types';
import { useTranslation } from '@/i18n/useTranslation';

interface ExerciseVisualCardProps {
  exerciseId: string;
  movementPattern: MovementPattern;
}

export function ExerciseVisualCard({
  exerciseId,
  movementPattern,
}: ExerciseVisualCardProps) {
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const frames = getExerciseImages(exerciseId, movementPattern);
  const [frameIndex, setFrameIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          setReduceMotion(enabled);
          if (enabled) setPaused(true);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (frames.length <= 1 || paused || reduceMotion) return;
    const id = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frames.length);
    }, 1400);
    return () => clearInterval(id);
  }, [frames.length, paused, reduceMotion]);

  const currentSource = frames[frameIndex];
  const phaseLabel =
    frameIndex === 0
      ? isEn
        ? '1/2 Start'
        : '1/2 Inicio'
      : isEn
        ? '2/2 End'
        : '2/2 Fin';

  return (
    <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <Pressable
        onPress={() => setFrameIndex((prev) => (prev + 1) % Math.max(1, frames.length))}
        className="items-center justify-center"
        accessibilityRole="button"
        accessibilityLabel={isEn ? 'Toggle exercise pose' : 'Alternar pose de ejercicio'}
      >
        {currentSource ? (
          <Image
            source={currentSource}
            style={{ width: 240, height: 240 }}
            resizeMode="contain"
          />
        ) : (
          <View className="h-48 w-full items-center justify-center rounded-xl border border-dashed border-zinc-700">
            <Text className="text-sm text-zinc-400">
              {isEn ? 'Visual guide coming soon' : 'Guía visual en preparación'}
            </Text>
          </View>
        )}
      </Pressable>

      {frames.length > 1 && (
        <View className="mt-3 flex-row items-center justify-between">
          <View className="rounded-full bg-zinc-800 px-3 py-1">
            <Text className="text-xs font-semibold text-zinc-200">
              {phaseLabel}
            </Text>
          </View>

          <Pressable
            onPress={() => setPaused((p) => !p)}
            className="rounded-full bg-emerald-600 px-3 py-1 active:bg-emerald-700"
          >
            <Text className="text-xs font-semibold text-white">
              {paused ? (isEn ? 'Resume' : 'Reanudar') : isEn ? 'Pause' : 'Pausar'}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
