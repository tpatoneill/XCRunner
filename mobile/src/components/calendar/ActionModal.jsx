import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { DAY_NAMES } from '../../../../shared/constants';
import { colors, spacing, radius, typography } from '../../theme';

export default function ActionModal({
  visible,
  sourceDayIndex,
  assignment,
  currentAssignments,
  onSwap,
  onClose,
}) {
  if (!visible || !sourceDayIndex) return null;

  const workout = assignment?.workouts;
  const sourceName = DAY_NAMES[sourceDayIndex - 1];

  // Build target day options (all days except the source)
  const targetDays = DAY_NAMES.map((name, i) => ({
    dayOfWeek: i + 1,
    name,
    shortName: name.slice(0, 3),
  })).filter((d) => d.dayOfWeek !== sourceDayIndex);

  // Get what's on each target day
  const dayMap = {};
  if (currentAssignments) {
    for (const a of currentAssignments) {
      dayMap[a.day_of_week] = a;
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.dialog}>
          <Text style={styles.title}>
            Move / Swap
          </Text>
          <Text style={styles.subtitle}>
            {workout?.name || 'Empty'} on {sourceName}
          </Text>
          <Text style={styles.instruction}>
            Select a day to swap with:
          </Text>

          <View style={styles.dayList}>
            {targetDays.map((d) => {
              const targetAssignment = dayMap[d.dayOfWeek];
              const targetWorkout = targetAssignment?.workouts;
              const targetCompleted = targetAssignment?.completed;

              return (
                <TouchableOpacity
                  key={d.dayOfWeek}
                  style={[
                    styles.dayOption,
                    targetCompleted && styles.dayOptionDisabled,
                  ]}
                  disabled={targetCompleted}
                  onPress={() => onSwap(sourceDayIndex, d.dayOfWeek)}
                  activeOpacity={0.6}
                >
                  <Text style={styles.dayOptionName}>{d.shortName}</Text>
                  <Text
                    style={[
                      styles.dayOptionWorkout,
                      targetCompleted && styles.dayOptionWorkoutDisabled,
                    ]}
                    numberOfLines={1}
                  >
                    {targetWorkout ? targetWorkout.name : '--'}
                  </Text>
                  {targetCompleted && (
                    <Text style={styles.completedBadge}>Done</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 340,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.accent,
    fontWeight: '600',
    marginBottom: spacing.md,
  },
  instruction: {
    ...typography.small,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  dayList: {
    gap: spacing.xs,
  },
  dayOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayOptionDisabled: {
    opacity: 0.4,
  },
  dayOptionName: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    width: 40,
  },
  dayOptionWorkout: {
    ...typography.small,
    color: colors.textMuted,
    flex: 1,
  },
  dayOptionWorkoutDisabled: {
    color: colors.textMuted,
  },
  completedBadge: {
    ...typography.micro,
    color: colors.success,
    fontWeight: '700',
  },
  cancelBtn: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  cancelBtnText: {
    ...typography.body,
    color: colors.danger,
    fontWeight: '600',
  },
});
