import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';

export interface BarChartDatum {
  label: string;
  value: number;
  color?: string;
}

interface SimpleBarChartProps {
  data: BarChartDatum[];
  height?: number;
  emptyText?: string;
}

export function SimpleBarChart({
  data,
  height = 150,
  emptyText = 'Sin datos suficientes todavía.',
}: SimpleBarChartProps) {
  const hasAny = data.some((d) => d.value > 0);
  if (data.length === 0 || !hasAny) {
    return (
      <View className="h-28 items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 px-4">
        <Text className="text-center text-xs text-zinc-400">{emptyText}</Text>
      </View>
    );
  }

  const width = 320;
  const padTop = 22;
  const padBottom = 26;
  const padX = 12;
  const chartH = height - padTop - padBottom;
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const slotW = (width - padX * 2) / data.length;
  const barW = Math.min(34, Math.max(14, slotW * 0.55));

  return (
    <View className="items-center">
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Line
          x1={padX}
          y1={padTop + chartH}
          x2={width - padX}
          y2={padTop + chartH}
          stroke="#27272A"
          strokeWidth={1}
        />
        {data.map((d, idx) => {
          const barH = Math.max(4, (d.value / maxVal) * chartH);
          const x = padX + idx * slotW + (slotW - barW) / 2;
          const y = padTop + chartH - barH;
          const cx = x + barW / 2;

          return (
            <React.Fragment key={`${d.label}-${idx}`}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={5}
                fill={d.color ?? '#10B981'}
              />
              <SvgText
                x={cx}
                y={y - 6}
                fontSize={10}
                fontWeight="bold"
                fill="#E4E4E7"
                textAnchor="middle"
              >
                {d.value}
              </SvgText>
              <SvgText
                x={cx}
                y={height - 8}
                fontSize={10}
                fill="#A1A1AA"
                textAnchor="middle"
              >
                {d.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}
