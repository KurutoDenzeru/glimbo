import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

interface SpendBarChartProps {
  data: ChartDatum[];
  color: string;
  labelColor: string;
  gridColor: string;
  height?: number;
  formatValue?: (value: number) => string;
}

export function SpendBarChart({
  data,
  color,
  labelColor,
  gridColor,
  height = 180,
  formatValue,
}: SpendBarChartProps) {
  const [width, setWidth] = useState(320);
  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width;
    if (next > 0 && Math.abs(next - width) > 1) setWidth(next);
  };
  const max = Math.max(1, ...data.map((item) => item.value));
  const left = 8;
  const right = 8;
  const top = 24;
  const bottom = 28;
  const plotHeight = height - top - bottom;
  const slot = Math.max(1, (width - left - right) / Math.max(1, data.length));
  const barWidth = Math.min(44, slot * 0.58);

  return (
    <View style={{ height }} onLayout={onLayout}>
      <Svg width={width} height={height}>
        <Line
          x1={left}
          y1={top + plotHeight}
          x2={width - right}
          y2={top + plotHeight}
          stroke={gridColor}
          strokeWidth={1}
        />
        {data.map((item, index) => {
          const barHeight = Math.max(2, (item.value / max) * plotHeight);
          const x = left + slot * index + (slot - barWidth) / 2;
          const y = top + plotHeight - barHeight;
          const valueText = formatValue ? formatValue(item.value) : String(item.value);
          return (
            <G key={`${item.label}-${index}`}>
              <Rect x={x} y={y} width={barWidth} height={barHeight} rx={6} fill={item.color ?? color} />
              <SvgText
                x={x + barWidth / 2}
                y={Math.max(12, y - 6)}
                fontSize={10}
                fontWeight="600"
                fill={labelColor}
                textAnchor="middle"
              >
                {valueText}
              </SvgText>
              <SvgText
                x={x + barWidth / 2}
                y={height - 8}
                fontSize={11}
                fill={labelColor}
                textAnchor="middle"
              >
                {item.label}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
