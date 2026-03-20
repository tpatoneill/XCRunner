import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import useCalendarStore from '../../../shared/store/useCalendarStore';
import useAuthStore from '../../../shared/store/useAuthStore';
import { DAY_NAMES } from '../../../shared/constants';

import WeekTabs from '../components/calendar/WeekTabs';
import CalendarGrid from '../components/calendar/CalendarGrid';
import LibraryStrip from '../components/calendar/LibraryStrip';
import GenerateModal from '../components/calendar/GenerateModal';
import ActionModal from '../components/calendar/ActionModal';
import ProfileSwitcher from '../components/calendar/ProfileSwitcher';

import { colors, spacing, radius, typography } from '../theme';

export default function CalendarScreen() {
  // Auth state
  const currentProfile = useAuthStore((s) => s.currentProfile);
  const teamMembers = useAuthStore((s) => s.teamMembers);
  const team = useAuthStore((s) => s.team);
  const canEdit = useAuthStore((s) => s.canEdit);

  // Calendar state
  const assignments = useCalendarStore((s) => s.assignments);
  const selectedWeek = useCalendarStore((s) => s.selectedWeek);
  const loading = useCalendarStore((s) => s.loading);
  const setSelectedWeek = useCalendarStore((s) => s.setSelectedWeek);
  const loadWeek = useCalendarStore((s) => s.loadWeek);
  const assignWorkout = useCalendarStore((s) => s.assignWorkout);
  const completeWorkout = useCalendarStore((s) => s.completeWorkout);
  const swapDays = useCalendarStore((s) => s.swapDays);
  const resetWeek = useCalendarStore((s) => s.resetWeek);
  const generateWeekAction = useCalendarStore((s) => s.generateWeek);

  // Local state
  const [viewingProfile, setViewingProfile] = useState(null);
  const [generateVisible, setGenerateVisible] = useState(false);
  const [actionModal, setActionModal] = useState({
    visible: false,
    dayIndex: null,
    assignment: null,
  });
  const [selectedDayForAssign, setSelectedDayForAssign] = useState(null);

  // Derive the profile being viewed
  const activeProfile = viewingProfile || currentProfile;
  const isEditable = activeProfile ? canEdit(activeProfile.id) : false;
  const weekAssignments = activeProfile ? assignments[selectedWeek] || [] : [];

  // Load week data when profile or week changes
  useEffect(() => {
    if (activeProfile?.id) {
      loadWeek(activeProfile.id, selectedWeek);
    }
  }, [activeProfile?.id, selectedWeek, loadWeek]);

  // Initialize viewing profile
  useEffect(() => {
    if (currentProfile && !viewingProfile) {
      setViewingProfile(currentProfile);
    }
  }, [currentProfile, viewingProfile]);

  // -- Day tap handler --
  const handleDayTap = useCallback(
    (dayIndex, assignment) => {
      if (!isEditable) {
        // View-only: show workout details
        const workout = assignment?.workouts;
        if (workout) {
          Alert.alert(
            workout.name,
            `Type: ${workout.type}\nDistance: ${workout.miles} mi${
              workout.description ? `\n\n${workout.description}` : ''
            }${assignment.completed ? '\n\nCompleted' : ''}`,
          );
        }
        return;
      }

      // If selecting a day for library assignment
      if (selectedDayForAssign) {
        // This day tap is the target for library assign
        return; // handled in handleLibraryDayAssign flow
      }

      // If assignment exists and is not completed, offer to complete
      if (assignment?.workout_id && !assignment.completed) {
        Alert.alert(
          'Mark Complete?',
          `Complete ${assignment.workouts?.name || 'workout'} on ${DAY_NAMES[dayIndex - 1]}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Complete',
              onPress: async () => {
                try {
                  await completeWorkout(
                    activeProfile.id,
                    selectedWeek,
                    dayIndex,
                    team?.id,
                  );
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                } catch (err) {
                  Alert.alert('Error', err.message || 'Could not complete workout');
                }
              },
            },
          ],
        );
      } else if (assignment?.completed) {
        // Already completed — show details
        const workout = assignment.workouts;
        if (workout) {
          Alert.alert(
            `${workout.name} (Completed)`,
            `Type: ${workout.type}\nDistance: ${workout.miles} mi`,
          );
        }
      } else {
        // Empty day — prompt to assign from library
        setSelectedDayForAssign(dayIndex);
        Alert.alert(
          `${DAY_NAMES[dayIndex - 1]}`,
          'Tap a workout in the Library strip below to assign it to this day.',
          [{ text: 'OK' }],
        );
      }
    },
    [isEditable, activeProfile, selectedWeek, team, completeWorkout, selectedDayForAssign],
  );

  // -- Long press handler --
  const handleDayLongPress = useCallback(
    (dayIndex, assignment) => {
      if (!isEditable) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setActionModal({ visible: true, dayIndex, assignment });
    },
    [isEditable],
  );

  // -- Swap handler --
  const handleSwap = useCallback(
    async (fromDay, toDay) => {
      setActionModal({ visible: false, dayIndex: null, assignment: null });
      try {
        await swapDays(activeProfile.id, selectedWeek, fromDay, toDay);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (err) {
        Alert.alert('Error', err.message || 'Could not swap days');
      }
    },
    [activeProfile, selectedWeek, swapDays],
  );

  // -- Library workout selected --
  const handleLibrarySelect = useCallback(
    (workout) => {
      if (selectedDayForAssign) {
        // Assign to the selected day
        const dayIndex = selectedDayForAssign;
        setSelectedDayForAssign(null);
        Alert.alert(
          'Assign Workout',
          `Assign "${workout.name}" to ${DAY_NAMES[dayIndex - 1]}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Assign',
              onPress: async () => {
                try {
                  await assignWorkout(activeProfile.id, selectedWeek, dayIndex, workout.id);
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                } catch (err) {
                  Alert.alert('Error', err.message || 'Could not assign workout');
                }
              },
            },
          ],
        );
      } else {
        // No day selected — ask which day
        Alert.alert(
          'Select a Day',
          'Tap a day on the calendar first, then tap a workout to assign it.',
          [{ text: 'OK' }],
        );
      }
    },
    [selectedDayForAssign, activeProfile, selectedWeek, assignWorkout],
  );

  // -- Generate handler --
  const handleGenerate = useCallback(
    async (tierId) => {
      await generateWeekAction(activeProfile.id, selectedWeek, tierId);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    [activeProfile, selectedWeek, generateWeekAction],
  );

  // -- Reset handler --
  const handleReset = useCallback(() => {
    Alert.alert(
      'Reset Week?',
      'This will remove all non-completed workouts for this week.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetWeek(activeProfile.id, selectedWeek);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            } catch (err) {
              Alert.alert('Error', err.message || 'Could not reset week');
            }
          },
        },
      ],
    );
  }, [activeProfile, selectedWeek, resetWeek]);

  // -- Profile switch --
  const handleProfileSwitch = useCallback(
    (member) => {
      setViewingProfile(member);
      setSelectedDayForAssign(null);
    },
    [],
  );

  if (!currentProfile) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>Please log in to view your calendar.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Profile switcher banner */}
      {teamMembers.length > 1 && (
        <ProfileSwitcher
          currentProfile={currentProfile}
          viewingProfile={activeProfile}
          teamMembers={teamMembers}
          onSelect={handleProfileSwitch}
        />
      )}

      {/* Week tabs */}
      <WeekTabs selectedWeek={selectedWeek} onSelect={setSelectedWeek} />

      {/* Calendar grid */}
      <CalendarGrid
        assignments={weekAssignments}
        loading={loading}
        isEditable={isEditable}
        onDayTap={handleDayTap}
        onDayLongPress={handleDayLongPress}
      />

      {/* Selected day indicator */}
      {selectedDayForAssign && isEditable && (
        <View style={styles.assignBanner}>
          <Text style={styles.assignBannerText}>
            Assigning to {DAY_NAMES[selectedDayForAssign - 1]} — tap a workout below
          </Text>
          <TouchableOpacity onPress={() => setSelectedDayForAssign(null)}>
            <Text style={styles.assignBannerCancel}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Action buttons */}
      {isEditable && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => setGenerateVisible(true)}
          >
            <Text style={styles.actionBtnText}>Generate</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnDanger]}
            onPress={handleReset}
          >
            <Text style={[styles.actionBtnText, styles.actionBtnDangerText]}>
              Reset
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* View-only banner */}
      {!isEditable && (
        <View style={styles.readOnlyBanner}>
          <Text style={styles.readOnlyText}>View only</Text>
        </View>
      )}

      {/* Library strip */}
      <View style={styles.libraryContainer}>
        <LibraryStrip
          onSelect={handleLibrarySelect}
          disabled={!isEditable}
        />
      </View>

      {/* Generate modal */}
      <GenerateModal
        visible={generateVisible}
        onClose={() => setGenerateVisible(false)}
        tierId={activeProfile?.tier_id || 'novice'}
        onApply={handleGenerate}
      />

      {/* Action (swap/move) modal */}
      <ActionModal
        visible={actionModal.visible}
        sourceDayIndex={actionModal.dayIndex}
        assignment={actionModal.assignment}
        currentAssignments={weekAssignments}
        onSwap={handleSwap}
        onClose={() =>
          setActionModal({ visible: false, dayIndex: null, assignment: null })
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
  },
  assignBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.accentLight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  assignBannerText: {
    ...typography.small,
    color: colors.accent,
    fontWeight: '500',
    flex: 1,
  },
  assignBannerCancel: {
    ...typography.small,
    color: colors.danger,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
  },
  actionBtnText: {
    ...typography.small,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  actionBtnDanger: {
    backgroundColor: colors.dangerLight,
  },
  actionBtnDangerText: {
    color: colors.danger,
  },
  readOnlyBanner: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  readOnlyText: {
    ...typography.micro,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  libraryContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
});
