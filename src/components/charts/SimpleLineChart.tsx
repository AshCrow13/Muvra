import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

export interface LineChartDatum {
  label: string;
  value: number;
}

interface SimpleLineChartProps {
  data: LineChartDatum[];
  unitLabel?: string;
  height?: number;
  emptyText?: string;
}

export function SimpleLineChart({
  data,
  unitLabel = '',
  height = 155,
  emptyText = 'Completa al menos 2 sesiones para ver la tendencia.',
}: SimpleLineChartProps) {
  if (data.length < 2) {
    return (
      <View className="h-28 items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 px-4">
        <Text className="text-center text-xs text-zinc-400">{emptyText}</Text>
      </View>
    );
  }

  const width = 320;
  const padTop = 20;
  const padBottom = 26;
  const padLeft = 36;
  const padRight = 14;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const vals = data.map((d) => d.value);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const minVal = Math.max(0, Math.floor(rawMin * 0.92));
  const maxVal = rawMax === minVal ? minVal + 10 : Math.ceil(rawMax * 1.05);
  const span = maxVal - minVal;

  const points = data.map((d, i) => {
    const x = padLeft + (i / Math.max(1, data.length - 1)) * chartW;
    const y = padTop + chartH - ((d.value - minVal) / span) * chartH;
    return { x, y, ...d };
  });

  const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <View className="items-center">
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Líneas guía */}
        {[0, 0.5, 1].map((t) => {
          const y = padTop + chartH * (1 - t);
          const lbl = Math.round(minVal + span * t);
          return (
            <React.Fragment key={t}>
              <Line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#27272A"
                strokeWidth={1}
              />
              <SvgText
                x={padLeft - 6}
                y={y + 3}
                fontSize={9}
                fill="#71717A"
                textAnchor="end"
              >
                {lbl}
              </SvgText>
            </React.Fragment>
          );
        })}

        <Polyline
          fill="none"
          stroke="#10B981"
          strokeWidth={2.5}
          points={polylinePoints}
        />

        {points.map((p, idx) => {
          const showLabel =
            idx === 0 || idx === points.length - 1 || points.length <= 5;
          return (
            <React.Fragment key={`${p.label}-${idx}`}>
              <Circle
                cx={p.x}
                cy={p.y}
                r={4}
                fill="#10B981"
                stroke="#09090B"
                strokeWidth={1.5}
              />
              {idx === points.length - 1 && (
                <SvgText
                  x={p.x}
                  y={p.y - 8}
                  fontSize={10}
                  fontWeight="bold"
                  fill="#34D399"
                  textAnchor="end"
                >
                  {p.value}
                  {unitLabel ? ` ${unitLabel}` : ''}
                </SvgText>
              )}
              {showLabel && (
                <SvgText
                  x={p.x}
                  y={height - 8}
                  fontSize={9}
                  fill="#A1A1AA"
                  textAnchor="middle"
                >
                  {p.label}
                </SvgText>
              )}
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}
