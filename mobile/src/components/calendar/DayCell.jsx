import React, { useRef, useCallback } from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { colors, spacing, radius, typography } from '../../theme';

const LONG_PRESS_DURATION = 500;

const TYPE_COLORS = {
  base: colors.accentLight,
  tempo: '#FFF3E0',
  long: '#E8F5E9',
  rest: colors.surfaceAlt,
};

const TYPE_TEXT_COLORS = {
  base: colors.accent,
  tempo: '#E65100',
  long: colors.success,
  rest: colors.textMuted,
};

export default function DayCell({
  dayIndex,
  dayLabel,
  assignment,
  isEditable,
  onTap,
  onLongPress,
}) {
  const workout = assignment?.workouts;
  const isCompleted = assignment?.completed;
  const isRest = workout?.type === 'rest' || (!workout && !assignment);
  const workoutType = workout?.type || 'rest';

  const handlePress = useCallback(() => {
    if (onTap) onTap(dayIndex, assignment);
  }, [dayIndex, assignment, onTap]);

  const handleLongPress = useCallback(() => {
    if (onLongPress && isEditable && assignment?.workout_id) {
      onLongPress(dayIndex, assignment);
    }
  }, [dayIndex, assignment, onLongPress, isEditable]);

  return (
    <TouchableOpacity
      style={[
        styles.cell,
        { backgroundColor: TYPE_COLORS[workoutType] || colors.surfaceAlt },
        isCompleted && styles.cellCompleted,
      ]}
      onPress={handlePress}
      onLongPress={handleLongPress}
      delayLongPress={LONG_PRESS_DURATION}
      activeOpacity={0.6}
    >
      <Text style={styles.dayLabel}>{dayLabel}</Text>
      {workout ? (
        <>
          <Text
            style={[
              styles.workoutName,
              { color: TYPE_TEXT_COLORS[workoutType] || colors.text },
            ]}
            numberOfLines={1}
          >
            {workout.name}
          </Text>
          <Text style={styles.miles}>
            {workout.miles > 0 ? `${workout.miles} mi` : 'Rest'}
          </Text>
        </>
      ) : (
        <Text style={styles.emptyLabel}>--</Text>
      )}
      {isCompleted && <View style={styles.checkBadge}><Text style={styles.checkMark}>Done</Text></View>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.sm,
    padding: spacing.xs,
    marginHorizontal: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cellCompleted: {
    borderColor: colors.success,
    borderWidth: 1.5,
  },
  dayLabel: {
    ...typography.micro,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 1,
  },
  workoutName: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  miles: {
    ...typography.micro,
    color: colors.textMuted,
    marginTop: 1,
  },
  emptyLabel: {
    ...typography.micro,
    color: colors.textMuted,
  },
  checkBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
  },
  checkMark: {
    fontSize: 8,
    fontWeight: '700',
    color: colors.success,
  },
});
