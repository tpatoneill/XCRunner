import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { colors, spacing, radius, typography, TIER_STYLES } from '../../theme';

const AVATAR_SIZE = 44;

export default function MemberRow({
  member,
  stats,
  isCoach,
  isSelf,
  onMakeCoach,
  onRemove,
}) {
  const tier = stats?.tier;
  const tierStyle = tier ? TIER_STYLES[tier.id] : null;
  const totalMiles = stats?.totalMiles ?? 0;
  const avgPerWeek = stats?.avgMilesPerWeek ?? 0;

  const handleLongPress = () => {
    if (!isCoach || isSelf) return;

    const options = [
      {
        text: 'Make Coach',
        onPress: () => {
          Alert.alert(
            'Transfer Coach Role',
            `Are you sure you want to make ${member.name} the new coach? You will lose your coach privileges.`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Transfer',
                style: 'destructive',
                onPress: () => onMakeCoach?.(member.id),
              },
            ],
          );
        },
      },
      {
        text: 'Remove from Team',
        style: 'destructive',
        onPress: () => {
          Alert.alert(
            'Remove Member',
            `Remove ${member.name} from the team?`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Remove',
                style: 'destructive',
                onPress: () => onRemove?.(member.id),
              },
            ],
          );
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ];

    Alert.alert(member.name, 'Choose an action', options);
  };

  const avatarContent = member.emoji || member.name?.charAt(0)?.toUpperCase() || '?';

  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.7}
      onLongPress={handleLongPress}
      delayLongPress={400}
      disabled={!isCoach || isSelf}
    >
      {/* Avatar */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{avatarContent}</Text>
      </View>

      {/* Name + tier */}
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {member.name}
          </Text>
          {member.role === 'coach' && (
            <View style={styles.coachPill}>
              <Text style={styles.coachPillText}>{'\uD83D\uDC51'} Coach</Text>
            </View>
          )}
        </View>

        <View style={styles.metaRow}>
          {tierStyle && tier && (
            <View style={[styles.tierBadge, { backgroundColor: tierStyle.bg }]}>
              <Text style={[styles.tierText, { color: tierStyle.color }]}>
                {tier.badge} {tier.label}
              </Text>
            </View>
          )}
          <Text style={styles.statText}>
            {totalMiles.toFixed(1)} mi total
          </Text>
          <Text style={styles.statSep}>{'\u00B7'}</Text>
          <Text style={styles.statText}>
            {avgPerWeek.toFixed(1)} mi/wk
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: 22,
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  name: {
    ...typography.body,
    fontWeight: '500',
    color: colors.text,
    flexShrink: 1,
  },
  coachPill: {
    backgroundColor: '#FFF3CD',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    marginLeft: spacing.sm,
  },
  coachPillText: {
    ...typography.micro,
    color: '#856404',
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  tierBadge: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 1,
    borderRadius: radius.sm,
    marginRight: spacing.sm,
  },
  tierText: {
    ...typography.micro,
    fontWeight: '600',
  },
  statText: {
    ...typography.small,
    color: colors.textMuted,
  },
  statSep: {
    ...typography.small,
    color: colors.textMuted,
    marginHorizontal: spacing.xs,
  },
});
