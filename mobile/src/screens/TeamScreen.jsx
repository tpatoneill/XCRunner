import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useAuthStore from '../../../shared/store/useAuthStore';
import useTeamStore from '../../../shared/store/useTeamStore';
import MemberRow from '../components/team/MemberRow';
import AddMemberModal from '../components/team/AddMemberModal';
import { colors, spacing, radius, typography } from '../theme';

export default function TeamScreen() {
  const currentProfile = useAuthStore((s) => s.currentProfile);
  const team = useAuthStore((s) => s.team);
  const isCoach = useAuthStore((s) => s.isCoach);

  const members = useTeamStore((s) => s.members);
  const loading = useTeamStore((s) => s.loading);
  const loadMembers = useTeamStore((s) => s.loadMembers);
  const removeMember = useTeamStore((s) => s.removeMember);
  const transferCoach = useTeamStore((s) => s.transferCoach);
  const getMemberStats = useTeamStore((s) => s.getMemberStats);

  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  const [statsMap, setStatsMap] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  const teamId = team?.id;

  // Load members on mount
  useEffect(() => {
    if (teamId) {
      loadMembers(teamId);
    }
  }, [teamId, loadMembers]);

  // Load stats for each member
  useEffect(() => {
    if (members.length === 0) return;

    let cancelled = false;
    const fetchStats = async () => {
      const map = {};
      await Promise.all(
        members.map(async (m) => {
          try {
            const stats = await getMemberStats(m.id);
            if (!cancelled) map[m.id] = stats;
          } catch {
            // Silently skip stats failures
          }
        }),
      );
      if (!cancelled) setStatsMap(map);
    };

    fetchStats();
    return () => { cancelled = true; };
  }, [members, getMemberStats]);

  const handleRefresh = useCallback(async () => {
    if (!teamId) return;
    setRefreshing(true);
    try {
      await loadMembers(teamId);
    } finally {
      setRefreshing(false);
    }
  }, [teamId, loadMembers]);

  const handleRemove = useCallback(async (profileId) => {
    try {
      await removeMember(profileId);
    } catch {
      // Error handled by store
    }
  }, [removeMember]);

  const handleMakeCoach = useCallback(async (newCoachId) => {
    if (!teamId || !currentProfile) return;
    try {
      await transferCoach(teamId, currentProfile.id, newCoachId);
      await refreshProfile();
    } catch {
      // Error handled by store
    }
  }, [teamId, currentProfile, transferCoach, refreshProfile]);

  const handleMemberAdded = useCallback((profile) => {
    // Reload the full member list to stay in sync
    if (teamId) loadMembers(teamId);
  }, [teamId, loadMembers]);

  // Sort: coach first, then alphabetical
  const sortedMembers = [...members].sort((a, b) => {
    if (a.role === 'coach' && b.role !== 'coach') return -1;
    if (b.role === 'coach' && a.role !== 'coach') return 1;
    return (a.name || '').localeCompare(b.name || '');
  });

  const renderItem = ({ item }) => (
    <MemberRow
      member={item}
      stats={statsMap[item.id]}
      isCoach={isCoach()}
      isSelf={item.id === currentProfile?.id}
      onMakeCoach={handleMakeCoach}
      onRemove={handleRemove}
    />
  );

  if (!teamId) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.emptyTitle}>No Team</Text>
          <Text style={styles.emptySubtitle}>
            You are not part of a team yet.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{team?.name || 'Team'}</Text>
          <Text style={styles.subtitle}>
            {members.length} {members.length === 1 ? 'member' : 'members'}
          </Text>
        </View>
      </View>

      {/* Roster */}
      {loading && members.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={sortedMembers}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.accent}
            />
          }
          ListEmptyComponent={
            <View style={styles.centered}>
              <Text style={styles.emptySubtitle}>No members yet.</Text>
            </View>
          }
        />
      )}

      {/* FAB — coach only */}
      {isCoach() && (
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.8}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}

      {/* Add member modal */}
      <AddMemberModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        teamId={teamId}
        onMemberAdded={handleMemberAdded}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.pageBg,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  subtitle: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  listContent: {
    paddingBottom: 100,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  fabText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '400',
    lineHeight: 30,
  },
});
