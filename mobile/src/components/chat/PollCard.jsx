import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, typography, spacing, radius } from '../../theme';

/**
 * PollCard — displays a poll question with voteable option bars.
 *
 * Props:
 *   question    – string (poll question / post content)
 *   options     – array of { id, label, votes } where votes is [{ count }] or number
 *   currentProfileId – id of the logged-in user (used to highlight their vote later)
 *   onVote      – (optionId) => void
 *   disabled    – boolean, if true tap does nothing
 */
export default function PollCard({ question, options = [], onVote, disabled }) {
  const totalVotes = useMemo(() => {
    return options.reduce((sum, o) => {
      const count = extractCount(o);
      return sum + count;
    }, 0);
  }, [options]);

  const handleVote = (optionId) => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onVote?.(optionId);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.question}>{question}</Text>
      {options.map((opt) => {
        const count = extractCount(opt);
        const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
        return (
          <TouchableOpacity
            key={opt.id}
            style={styles.optionRow}
            activeOpacity={0.7}
            onPress={() => handleVote(opt.id)}
            disabled={disabled}
          >
            {/* Fill bar */}
            <View style={[styles.fill, { width: `${pct}%` }]} />
            <View style={styles.optionContent}>
              <Text style={styles.optionLabel} numberOfLines={1}>
                {opt.label}
              </Text>
              <Text style={styles.optionCount}>
                {count} {count === 1 ? 'vote' : 'votes'} ({pct}%)
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
      <Text style={styles.totalLabel}>
        {totalVotes} total {totalVotes === 1 ? 'vote' : 'votes'}
      </Text>
    </View>
  );
}

/**
 * Supabase returns votes as [{ count: N }] from the aggregate join.
 * Handle both that shape and a plain number.
 */
function extractCount(option) {
  if (!option.votes) return 0;
  if (typeof option.votes === 'number') return option.votes;
  if (Array.isArray(option.votes)) {
    return option.votes[0]?.count ?? 0;
  }
  return 0;
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.sm,
  },
  question: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  optionRow: {
    position: 'relative',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.accentLight,
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  optionLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    marginRight: spacing.sm,
  },
  optionCount: {
    ...typography.small,
    color: colors.textMuted,
  },
  totalLabel: {
    ...typography.micro,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
});
