import React, { useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing, radius } from '../../theme';
import PollCard from './PollCard';

/**
 * ChatBubble — renders a single post in the chat feed.
 *
 * Props:
 *   post              – full post object from the store
 *   currentProfileId  – logged-in user's profile id
 *   onVote            – (pollOptionId) => void
 *   onAvatarPress     – (profileId) => void
 */
export default function ChatBubble({ post, currentProfileId, onVote, onAvatarPress }) {
  const profile = post.profiles ?? {};
  const timestamp = useFormattedTimestamp(post.created_at);
  const isShoutout = post.type === 'shoutout';
  const isPoll = post.type === 'poll';
  const isPhoto = post.type === 'photo';

  return (
    <View style={[styles.row, isShoutout && styles.shoutoutRow]}>
      {/* Avatar */}
      <TouchableOpacity
        onPress={() => onAvatarPress?.(profile.id)}
        activeOpacity={0.7}
      >
        {profile.avatar_url ? (
          <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarInitial}>
              {(profile.name ?? '?')[0].toUpperCase()}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Body */}
      <View style={styles.body}>
        {/* Header line */}
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {profile.name ?? 'Unknown'}
          </Text>
          <Text style={styles.time}>{timestamp}</Text>
        </View>

        {/* Shoutout badge */}
        {isShoutout && (
          <View style={styles.shoutoutBadge}>
            <Text style={styles.shoutoutEmoji}>🏃</Text>
            <Text style={styles.shoutoutText}>{post.content}</Text>
          </View>
        )}

        {/* Text content */}
        {!isShoutout && !isPoll && (
          <Text style={styles.content}>{post.content}</Text>
        )}

        {/* Photo */}
        {isPhoto && post.photo_url && (
          <Image
            source={{ uri: post.photo_url }}
            style={styles.photo}
            resizeMode="cover"
          />
        )}

        {/* Poll */}
        {isPoll && (
          <PollCard
            question={post.content}
            options={post.poll_options ?? []}
            currentProfileId={currentProfileId}
            onVote={onVote}
          />
        )}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Timestamp formatting hook
// ---------------------------------------------------------------------------
function useFormattedTimestamp(isoString) {
  return useMemo(() => formatTimestamp(isoString), [isoString]);
}

function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;

  const isToday = date.toDateString() === now.toDateString();
  const timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  if (isToday) return `Today ${timeStr}`;

  // Check if same ISO week (within last 7 days)
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays < 7) {
    const dayName = date.toLocaleDateString([], { weekday: 'short' });
    return `${dayName} ${timeStr}`;
  }

  // Older
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  shoutoutRow: {
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    marginHorizontal: spacing.sm,
    marginVertical: spacing.xs,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: spacing.sm,
    marginTop: 2,
  },
  avatarPlaceholder: {
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    ...typography.small,
    fontWeight: '600',
    color: colors.accent,
  },
  body: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  name: {
    ...typography.small,
    fontWeight: '600',
    color: colors.text,
    marginRight: spacing.sm,
  },
  time: {
    ...typography.micro,
    color: colors.textMuted,
  },
  content: {
    ...typography.body,
    color: colors.text,
  },
  photo: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
    marginTop: spacing.sm,
    backgroundColor: colors.surfaceAlt,
  },
  shoutoutBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shoutoutEmoji: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  shoutoutText: {
    ...typography.body,
    color: colors.success,
    fontWeight: '500',
    flex: 1,
  },
});
