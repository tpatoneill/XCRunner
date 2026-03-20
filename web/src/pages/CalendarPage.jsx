import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { colors } from '../theme';
import useCalendarStore from '../../../shared/store/useCalendarStore';
import useAuthStore from '../../../shared/store/useAuthStore';
import { DAY_NAMES } from '../../../shared/constants';
import WeekTabs from '../components/calendar/WeekTabs';
import CalendarGrid from '../components/calendar/CalendarGrid';
import LibraryStrip from '../components/calendar/LibraryStrip';
import GenerateModal from '../components/calendar/GenerateModal';
import ProfileSwitcher from '../components/calendar/ProfileSwitcher';
import { ToastProvider, useToast } from '../components/calendar/Toast';

function CalendarPageInner() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();

  // Auth store
  const currentProfile = useAuthStore((s) => s.currentProfile);
  const teamMembers = useAuthStore((s) => s.teamMembers);
  const canEdit = useAuthStore((s) => s.canEdit);
  const team = useAuthStore((s) => s.team);

  // Calendar store
  const assignments = useCalendarStore((s) => s.assignments);
  const selectedWeek = useCalendarStore((s) => s.selectedWeek);
  const loading = useCalendarStore((s) => s.loading);
  const setSelectedWeek = useCalendarStore((s) => s.setSelectedWeek);
  const loadWeek = useCalendarStore((s) => s.loadWeek);
  const assignWorkout = useCalendarStore((s) => s.assignWorkout);
  const completeWorkout = useCalendarStore((s) => s.completeWorkout);
  const swapDays = useCalendarStore((s) => s.swapDays);
  const resetWeek = useCalendarStore((s) => s.resetWeek);
  const removeAssignment = useCalendarStore((s) => s.removeAssignment);
  const uncompleteWorkout = useCalendarStore((s) => s.uncompleteWorkout);
  const generateWeekAction = useCalendarStore((s) => s.generateWeek);

  const showToast = useToast();

  // Determine which profile we're viewing
  const viewingId = routeId || currentProfile?.id;
  const isOwnProfile = viewingId === currentProfile?.id;
  const editable = isOwnProfile && canEdit(viewingId);

  // Find the viewed member's name for the banner
  const viewedMember = teamMembers.find((m) => m.id === viewingId);
  const viewedName = viewedMember?.display_name || viewedMember?.full_name || 'Unknown';

  // Modal state
  const [showGenerate, setShowGenerate] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Load assignments when profile or week changes
  useEffect(() => {
    if (viewingId) {
      loadWeek(viewingId, selectedWeek);
    }
  }, [viewingId, selectedWeek, loadWeek]);

  // Handle completing a workout
  const handleComplete = useCallback(
    async (dayOfWeek) => {
      if (!viewingId) return;
      try {
        await completeWorkout(viewingId, selectedWeek, dayOfWeek, team?.id);
        showToast(`${DAY_NAMES[dayOfWeek - 1]} workout completed!`, 'success');
      } catch (err) {
        showToast('Failed to complete workout', 'error');
      }
    },
    [viewingId, selectedWeek, completeWorkout, team, showToast]
  );

  // Handle drop on a day cell
  const handleDrop = useCallback(
    async (targetDow, payload) => {
      if (!viewingId) return;

      if (payload.type === 'library') {
        // Assign from library
        try {
          await assignWorkout(viewingId, selectedWeek, targetDow, payload.id);
          showToast('Workout assigned!', 'success');
        } catch (err) {
          showToast('Failed to assign workout', 'error');
        }
      } else if (payload.type === 'cal') {
        // Swap two calendar days
        if (payload.dow === targetDow && payload.wk === selectedWeek) return;
        try {
          await swapDays(viewingId, selectedWeek, payload.dow, targetDow);
          showToast(
            `Swapped ${DAY_NAMES[payload.dow - 1]} \u2194 ${DAY_NAMES[targetDow - 1]}`,
            'swap'
          );
        } catch (err) {
          showToast('Failed to swap days', 'error');
        }
      }
    },
    [viewingId, selectedWeek, assignWorkout, swapDays, showToast]
  );

  // Handle removing a workout from a day
  const handleRemove = useCallback(
    async (dayOfWeek) => {
      if (!viewingId) return;
      try {
        await removeAssignment(viewingId, selectedWeek, dayOfWeek);
        showToast('Workout removed', 'info');
      } catch (err) {
        showToast('Failed to remove workout', 'error');
      }
    },
    [viewingId, selectedWeek, removeAssignment, showToast]
  );

  // Handle uncompleting a workout
  const handleUncomplete = useCallback(
    async (dayOfWeek) => {
      if (!viewingId) return;
      try {
        await uncompleteWorkout(viewingId, selectedWeek, dayOfWeek);
        showToast('Workout marked incomplete', 'info');
      } catch (err) {
        showToast('Failed to update workout', 'error');
      }
    },
    [viewingId, selectedWeek, uncompleteWorkout, showToast]
  );

  // Handle week generation
  const handleApplyGenerate = useCallback(
    async () => {
      if (!viewingId || !currentProfile) return;
      try {
        const tierId = currentProfile.tier || 'novice';
        await generateWeekAction(viewingId, selectedWeek, tierId);
        setShowGenerate(false);
        showToast('Week generated!', 'success');
      } catch (err) {
        showToast('Failed to generate week', 'error');
      }
    },
    [viewingId, selectedWeek, currentProfile, generateWeekAction, showToast]
  );

  // Handle week reset
  const handleReset = useCallback(async () => {
    if (!viewingId) return;
    try {
      await resetWeek(viewingId, selectedWeek);
      setShowResetConfirm(false);
      showToast('Week reset!', 'info');
    } catch (err) {
      showToast('Failed to reset week', 'error');
    }
  }, [viewingId, selectedWeek, resetWeek, showToast]);

  // Profile switcher handlers
  const handleSwitchProfile = useCallback(
    (profileId) => {
      if (profileId === currentProfile?.id) {
        navigate('/calendar');
      } else {
        navigate(`/calendar/${profileId}`);
      }
    },
    [currentProfile, navigate]
  );

  const handleBackToMine = useCallback(() => {
    navigate('/calendar');
  }, [navigate]);

  const weekAssignments = assignments[selectedWeek] || [];

  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.text, margin: 0 }}>
          Calendar
        </h1>
        {teamMembers.length > 1 && (
          <ProfileSwitcher
            currentProfile={currentProfile}
            teamMembers={teamMembers}
            viewingId={viewingId}
            onSwitch={handleSwitchProfile}
            onBackToMine={handleBackToMine}
          />
        )}
      </div>

      {/* Read-only banner */}
      {!isOwnProfile && (
        <div
          style={{
            background: colors.accentLight,
            border: `1px solid ${colors.accent}`,
            borderRadius: 8,
            padding: '10px 16px',
            marginBottom: 16,
            fontSize: 14,
            color: colors.accent,
            fontWeight: 600,
          }}
        >
          Viewing {viewedName}'s calendar — read only
        </div>
      )}

      {/* Week tabs + action buttons row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <WeekTabs selectedWeek={selectedWeek} onSelectWeek={setSelectedWeek} />

        {editable && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setShowGenerate(true)}
              style={{
                padding: '6px 16px',
                borderRadius: 6,
                border: 'none',
                background: '#7C3AED',
                color: '#fff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Generate week
            </button>
            <button
              onClick={() => setShowResetConfirm(true)}
              style={{
                padding: '6px 16px',
                borderRadius: 6,
                border: `1px solid ${colors.danger}`,
                background: 'transparent',
                color: colors.danger,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reset week
            </button>
          </div>
        )}
      </div>

      {/* Calendar grid */}
      <CalendarGrid
        assignments={weekAssignments}
        weekNum={selectedWeek}
        editable={editable}
        onComplete={handleComplete}
        onUncomplete={handleUncomplete}
        onRemove={handleRemove}
        onDrop={handleDrop}
        loading={loading}
      />

      {/* Library strip */}
      <LibraryStrip editable={editable} />

      {/* Generate modal */}
      {showGenerate && (
        <GenerateModal
          tierId={currentProfile?.tier || 'novice'}
          onApply={handleApplyGenerate}
          onClose={() => setShowGenerate(false)}
        />
      )}

      {/* Reset confirmation overlay */}
      {showResetConfirm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onClick={() => setShowResetConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: colors.surface,
              borderRadius: 14,
              padding: 24,
              width: '90%',
              maxWidth: 400,
              boxShadow: '0 12px 40px rgba(0,0,0,0.18)',
              textAlign: 'center',
            }}
          >
            <h3 style={{ fontSize: 16, fontWeight: 700, color: colors.text, marginBottom: 8 }}>
              Reset Week {selectedWeek}?
            </h3>
            <p style={{ fontSize: 14, color: colors.textMuted, marginBottom: 20 }}>
              This will delete all non-completed assignments for this week. Completed workouts will be preserved.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                onClick={() => setShowResetConfirm(false)}
                style={{
                  padding: '8px 20px',
                  borderRadius: 8,
                  border: `1px solid ${colors.border}`,
                  background: colors.surface,
                  color: colors.textMuted,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleReset}
                style={{
                  padding: '8px 20px',
                  borderRadius: 8,
                  border: 'none',
                  background: colors.danger,
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CalendarPage() {
  return (
    <ToastProvider>
      <CalendarPageInner />
    </ToastProvider>
  );
}
