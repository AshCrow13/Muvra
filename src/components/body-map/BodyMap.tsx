import React from 'react';
import { View } from 'react-native';
import Body, { type ExtendedBodyPart, type Slug } from 'react-native-body-highlighter';
import type { BodyMapGender } from '@/domain/types';

export interface BodyMapProps {
  gender: BodyMapGender;
  side: 'front' | 'back';
  data?: ExtendedBodyPart[];
  colors?: string[];
  scale?: number;
  onBodyPartPress?: (part: ExtendedBodyPart) => void;
}

const DISABLED_AUXILIARY_SLUGS: Slug[] = [
  'ankles',
  'feet',
  'hair',
  'hands',
  'head',
  'knees',
  'tibialis',
];

export function BodyMap({
  gender,
  side,
  data = [],
  colors = ['#10B981', '#EAB308', '#F97316', '#EF4444'],
  scale = 1.15,
  onBodyPartPress,
}: BodyMapProps) {
  return (
    <View className="items-center justify-center py-2">
      <Body
        data={data}
        gender={gender}
        side={side}
        scale={scale}
        defaultFill="#3F3F46"
        defaultStroke="#18181B"
        defaultStrokeWidth={0.75}
        border="#52525B"
        colors={colors}
        disabledParts={DISABLED_AUXILIARY_SLUGS}
        onBodyPartPress={onBodyPartPress}
      />
    </View>
  );
}
