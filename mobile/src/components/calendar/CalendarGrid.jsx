import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import DayCell from './DayCell';
import { DAY_NAMES } from '../../../../shared/constants';
import { colors, spacing, typography } from '../../theme';

const SHORT_DAYS = DAY_NAMES.map((d) => d.slice(0, 3));

export default function CalendarGrid({
  assignments,
  loading,
  isEditable,
  onDayTap,
  onDayLongPress,
}) {
  // Build a map from dayOfWeek (1-7) to assignment
  const dayMap = {};
  if (assignments) {
    for (const a of assignments) {
      dayMap[a.day_of_week] = a;
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {SHORT_DAYS.map((label, i) => (
          <DayCell
            key={i}
            dayIndex={i + 1}
            dayLabel={label}
            assignment={dayMap[i + 1] || null}
            isEditable={isEditable}
            onTap={onDayTap}
            onLongPress={onDayLongPress}
          />
        ))}
      </View>
      {assignments && assignments.length > 0 && (
        <Text style={styles.totalText}>
          Total:{' '}
          {assignments
            .reduce((sum, a) => sum + (a.workouts?.miles || 0), 0)
            .toFixed(1)}{' '}
          mi
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: 2,
  },
  loadingContainer: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  totalText: {
    ...typography.small,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: spacing.xs,
    paddingRight: spacing.xs,
  },
});
