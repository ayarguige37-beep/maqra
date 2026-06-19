import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface ProgressRingProps {
  size?: number;
  strokeWidth?: number;
  value: number;
  max: number;
  color?: string;
  underlayColor?: string;
  label?: string;
}

export default function ProgressRing({
  size = 130,
  strokeWidth = 10,
  value,
  max,
  color = '#0D3B66',
  underlayColor = '#E6E3DC',
  label = '2024 Reading Goal'
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <View style={styles.container}>
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size} style={styles.svg}>
          {/* Background circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={underlayColor}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        {/* Inner Text */}
        <View style={styles.textContainer}>
          <Text style={styles.valueText}>{value}</Text>
          <Text style={styles.maxText}>of {max} books</Text>
        </View>
      </View>
      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  textContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  valueText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0D3B66',
  },
  maxText: {
    fontSize: 11,
    color: '#7C7A74',
    marginTop: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2B2A27',
    marginTop: 12,
    textAlign: 'center',
  },
});
