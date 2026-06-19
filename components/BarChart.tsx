import React from 'react';
import { View, StyleSheet, Text, Dimensions } from 'react-native';

interface BarData {
  label: string;
  value: number;
}

interface BarChartProps {
  data?: BarData[];
  title?: string;
  subtitle?: string;
  averageText?: string;
  height?: number;
}

export default function BarChart({
  data = [
    { label: 'Jan', value: 1 },
    { label: 'Feb', value: 2 },
    { label: 'Mar', value: 1 },
    { label: 'Apr', value: 3 },
    { label: 'May', value: 2 },
    { label: 'Jun', value: 1 },
  ],
  title = 'Monthly Activity',
  subtitle = 'Books finished in 2024',
  averageText = '1.8 avg',
  height = 140,
}: BarChartProps) {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <Text style={styles.average}>{averageText}</Text>
      </View>

      {/* Chart Bars */}
      <View style={[styles.chartContainer, { height }]}>
        {data.map((item, index) => {
          const percentage = (item.value / maxValue) * 100;
          // Let's highlight the maximum value or April to match mockup
          const isHighest = item.value === maxValue;

          return (
            <View key={index} style={styles.column}>
              <View style={styles.track}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: `${percentage}%`,
                      backgroundColor: isHighest ? '#0D3B66' : '#C7C5C0',
                    },
                  ]}
                />
              </View>
              <Text style={styles.label}>{item.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0D3B66',
  },
  subtitle: {
    fontSize: 11,
    color: '#7C7A74',
    marginTop: 2,
  },
  average: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0D3B66',
    backgroundColor: '#E6ECF2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
  },
  column: {
    alignItems: 'center',
    flex: 1,
  },
  track: {
    height: '80%',
    width: 14,
    backgroundColor: '#F3F2EE',
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    borderRadius: 7,
  },
  label: {
    fontSize: 10,
    color: '#7C7A74',
    marginTop: 8,
    fontWeight: '500',
  },
});
