import React, { useEffect, useState, useCallback } from 'react';
import { colors } from '../theme.js';
import useAuthStore from '../../../shared/store/useAuthStore.js';
import useTeamStore from '../../../shared/store/useTeamStore.js';
import MemberCard from '../components/team/MemberCard.jsx';
import AddMemberModal from '../components/team/AddMemberModal.jsx';
import ConfirmDialog from '../components/team/ConfirmDialog.jsx';

export default function TeamPage() {
  const currentProfile = useAuthStore((s) => s.currentProfile);
  const team = useAuthStore((s) => s.team);
  const isCoach = useAuthStore((s) => s.isCoach);
  const loadTeam = useAuthStore((s) => s.loadTeam);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  const members = useTeamStore((s) => s.members);
  const loading = useTeamStore((s) => s.loading);
  const loadMembers = useTeamStore((s) => s.loadMembers);
  const removeMember = useTeamStore((s) => s.removeMember);
  const transferCoach = useTeamStore((s) => s.transferCoach);
  const getMemberStats = useTeamStore((s) => s.getMemberStats);

  const [statsMap, setStatsMap] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // { type, member }

  // Load members on mount
  useEffect(() => {
    if (team?.id) {
      loadMembers(team.id);
    }
  }, [team?.id, loadMembers]);

  // Load stats for each member
  useEffect(() => {
    if (members.length === 0) return;

    let cancelled = false;
    const loadAllStats = async () => {
      const entries = await Promise.all(
        members.map(async (m) => {
          try {
            const stats = await getMemberStats(m.id);
            return [m.id, stats];
          } catch {
            return [m.id, null];
          }
        })
      );
      if (!cancelled) {
        setStatsMap(Object.fromEntries(entries));
      }
    };

    loadAllStats();
    return () => { cancelled = true; };
  }, [members, getMemberStats]);

  // Compute season progress
  const weeksElapsed = (() => {
    if (!team?.created_at) return 0;
    const created = new Date(team.created_at);
    const now = new Date();
    return Math.max(1, Math.ceil((now - created) / (7 * 24 * 60 * 60 * 1000)));
  })();

  const teamAvgMiles = (() => {
    const allTotals = Object.values(statsMap).filter(Boolean).map((s) => s.totalMiles);
    if (allTotals.length === 0) return 0;
    return allTotals.reduce((a, b) => a + b, 0) / allTotals.length;
  })();

  // Coach actions
  const handleMakeCoach = useCallback((member) => {
    setConfirmAction({ type: 'makeCoach', member });
  }, []);

  const handleRemove = useCallback((member) => {
    setConfirmAction({ type: 'remove', member });
  }, []);

  const executeConfirm = useCallback(async () => {
    if (!confirmAction) return;
    const { type, member } = confirmAction;
    setConfirmAction(null);

    try {
      if (type === 'makeCoach') {
        await transferCoach(team.id, currentProfile.id, member.id);
        await refreshProfile();
        await loadTeam(team.id);
      } else if (type === 'remove') {
        await removeMember(member.id);
        await loadTeam(team.id);
      }
    } catch (err) {
      console.error('Action failed:', err);
    }
  }, [confirmAction, team, currentProfile, transferCoach, removeMember, refreshProfile, loadTeam]);

  const coachMode = isCoach();

  // Sort: coach first, then alphabetical
  const sortedMembers = [...members].sort((a, b) => {
    if (a.role === 'coach' && b.role !== 'coach') return -1;
    if (b.role === 'coach' && a.role !== 'coach') return 1;
    return (a.name || '').localeCompare(b.name || '');
  });

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.teamName}>{team?.name || 'Team'}</h1>
        <div style={styles.progressRow}>
          <span style={styles.progressLabel}>Season progress</span>
          <div style={styles.progressStats}>
            <span style={styles.progressValue}>
              {weeksElapsed} {weeksElapsed === 1 ? 'week' : 'weeks'}
            </span>
            <span style={styles.progressDot}>&middot;</span>
            <span style={styles.progressValue}>
              {teamAvgMiles.toFixed(1)} avg mi
            </span>
          </div>
        </div>
      </div>

      {/* Roster */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Roster</h2>
          <span style={styles.memberCount}>{members.length} members</span>
        </div>

        {loading && members.length === 0 && (
          <p style={styles.emptyText}>Loading roster...</p>
        )}

        {!loading && members.length === 0 && (
          <p style={styles.emptyText}>No team members yet.</p>
        )}

        {sortedMembers.map((member) => (
          <MemberCard
            key={member.id}
            member={member}
            stats={statsMap[member.id]}
            isCoach={coachMode}
            isSelf={member.id === currentProfile?.id}
            onMakeCoach={handleMakeCoach}
            onRemove={handleRemove}
          />
        ))}

        {/* Add member button (coach only) */}
        {coachMode && (
          <button
            style={styles.addBtn}
            onClick={() => setShowAddModal(true)}
          >
            + Add Member
          </button>
        )}
      </div>

      {/* Add member modal */}
      <AddMemberModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
      />

      {/* Confirm dialog for make coach */}
      <ConfirmDialog
        open={confirmAction?.type === 'makeCoach'}
        title="Transfer Coach Role"
        message={`Are you sure you want to make ${confirmAction?.member?.name} the coach? You will be demoted to a regular member.`}
        confirmLabel="Transfer"
        danger={false}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmAction(null)}
      />

      {/* Confirm dialog for remove */}
      <ConfirmDialog
        open={confirmAction?.type === 'remove'}
        title="Remove Member"
        message={`Are you sure you want to remove ${confirmAction?.member?.name} from the team? This cannot be undone.`}
        confirmLabel="Remove"
        danger
        onConfirm={executeConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}

const styles = {
  page: {
    padding: '24px 20px 40px',
    maxWidth: 600,
    margin: '0 auto',
  },
  header: {
    marginBottom: 28,
  },
  teamName: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    color: colors.text,
  },
  progressRow: {
    marginTop: 8,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  progressStats: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  progressValue: {
    fontSize: 15,
    fontWeight: 600,
    color: colors.text,
  },
  progressDot: {
    color: colors.border,
    fontSize: 18,
  },
  section: {
    marginTop: 0,
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 14,
  },
  sectionTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: colors.text,
  },
  memberCount: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: 500,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    padding: '24px 0',
  },
  addBtn: {
    width: '100%',
    padding: '14px 0',
    marginTop: 6,
    fontSize: 15,
    fontWeight: 600,
    color: colors.accent,
    background: colors.accentLight,
    border: `1px dashed ${colors.accent}`,
    borderRadius: 12,
    cursor: 'pointer',
  },
};
