import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, spacing, radius, typography } from '../../theme';
import { WEEK_RANGE } from '../../../../shared/constants';

const weeks = Array.from(
  { length: WEEK_RANGE.max - WEEK_RANGE.min + 1 },
  (_, i) => WEEK_RANGE.min + i,
);

export default function WeekTabs({ selectedWeek, onSelect }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {weeks.map((w) => {
        const active = w === selectedWeek;
        return (
          <TouchableOpacity
            key={w}
            style={[styles.pill, active && styles.pillActive]}
            onPress={() => onSelect(w)}
            activeOpacity={0.7}
          >
            <Text style={[styles.pillText, active && styles.pillTextActive]}>
              Wk {w}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  pillText: {
    ...typography.small,
    fontWeight: '500',
    color: colors.textMuted,
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
});
