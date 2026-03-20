import React, { useEffect, useCallback, useState, useRef } from 'react';
import {
  View,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import useAuthStore from '../../../shared/store/useAuthStore';
import useChatStore from '../../../shared/store/useChatStore';
import ChatBubble from '../components/chat/ChatBubble';
import ComposeBar from '../components/chat/ComposeBar';
import PollComposer from '../components/chat/PollComposer';
import { colors, typography, spacing } from '../theme';

const LAST_SEEN_KEY = 'chat_last_seen';

export default function ChatScreen({ navigation }) {
  const currentProfile = useAuthStore((s) => s.currentProfile);
  const team = useAuthStore((s) => s.team);
  const posts = useChatStore((s) => s.posts);
  const loading = useChatStore((s) => s.loading);
  const loadPosts = useChatStore((s) => s.loadPosts);
  const sendPost = useChatStore((s) => s.sendPost);
  const sendPhoto = useChatStore((s) => s.sendPhoto);
  const createPoll = useChatStore((s) => s.createPoll);
  const vote = useChatStore((s) => s.vote);
  const subscribeToChat = useChatStore((s) => s.subscribeToChat);

  const [sending, setSending] = useState(false);
  const [pollVisible, setPollVisible] = useState(false);
  const flatListRef = useRef(null);

  const teamId = team?.id;
  const profileId = currentProfile?.id;

  // -----------------------------------------------------------------------
  // Load posts + realtime subscription
  // -----------------------------------------------------------------------
  useEffect(() => {
    if (!teamId) return;
    loadPosts(teamId);
    const unsub = subscribeToChat(teamId);
    return unsub;
  }, [teamId, loadPosts, subscribeToChat]);

  // -----------------------------------------------------------------------
  // Track last-seen post for unread badge
  // -----------------------------------------------------------------------
  useEffect(() => {
    if (posts.length === 0) return;
    // The newest post is at index 0 (store is sorted newest-first)
    const newestTimestamp = posts[0]?.created_at;
    if (newestTimestamp) {
      SecureStore.setItemAsync(LAST_SEEN_KEY, newestTimestamp).catch(() => {});
    }
  }, [posts]);

  // -----------------------------------------------------------------------
  // Send text
  // -----------------------------------------------------------------------
  const handleSendText = useCallback(
    async (text) => {
      if (!teamId || !profileId) return;
      setSending(true);
      try {
        await sendPost(teamId, profileId, text);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (err) {
        console.warn('sendPost error', err);
      } finally {
        setSending(false);
      }
    },
    [teamId, profileId, sendPost],
  );

  // -----------------------------------------------------------------------
  // Send photo
  // -----------------------------------------------------------------------
  const handleSendPhoto = useCallback(
    async (uri, fileName) => {
      if (!teamId || !profileId) return;
      setSending(true);
      try {
        // Build a file-like object for Supabase upload
        const response = await fetch(uri);
        const blob = await response.blob();
        await sendPhoto(teamId, profileId, '', blob, fileName);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (err) {
        console.warn('sendPhoto error', err);
      } finally {
        setSending(false);
      }
    },
    [teamId, profileId, sendPhoto],
  );

  // -----------------------------------------------------------------------
  // Create poll
  // -----------------------------------------------------------------------
  const handleCreatePoll = useCallback(
    async (question, options) => {
      if (!teamId || !profileId) return;
      setSending(true);
      try {
        await createPoll(teamId, profileId, question, options);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (err) {
        console.warn('createPoll error', err);
      } finally {
        setSending(false);
      }
    },
    [teamId, profileId, createPoll],
  );

  // -----------------------------------------------------------------------
  // Vote
  // -----------------------------------------------------------------------
  const handleVote = useCallback(
    async (pollOptionId) => {
      if (!profileId) return;
      try {
        await vote(pollOptionId, profileId);
      } catch (err) {
        console.warn('vote error', err);
      }
    },
    [profileId, vote],
  );

  // -----------------------------------------------------------------------
  // Avatar tap → navigate to that user's calendar
  // -----------------------------------------------------------------------
  const handleAvatarPress = useCallback(
    (targetProfileId) => {
      if (navigation && targetProfileId) {
        navigation.navigate('Calendar', { profileId: targetProfileId });
      }
    },
    [navigation],
  );

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  const renderItem = useCallback(
    ({ item }) => (
      <ChatBubble
        post={item}
        currentProfileId={profileId}
        onVote={handleVote}
        onAvatarPress={handleAvatarPress}
      />
    ),
    [profileId, handleVote, handleAvatarPress],
  );

  const keyExtractor = useCallback((item) => item.id, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {loading && posts.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.accent} />
          </View>
        ) : posts.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.emptyText}>
              No posts yet. Start the conversation!
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={posts}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            inverted
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          />
        )}

        <ComposeBar
          avatarUrl={currentProfile?.avatar_url}
          avatarInitial={currentProfile?.name}
          onSendText={handleSendText}
          onSendPhoto={handleSendPhoto}
          onOpenPoll={() => setPollVisible(true)}
          sending={sending}
        />
      </KeyboardAvoidingView>

      <PollComposer
        visible={pollVisible}
        onClose={() => setPollVisible(false)}
        onCreate={handleCreatePoll}
      />
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------
// Utility: get unread count for use in tab bar badge
// ---------------------------------------------------------------------------
export async function getUnreadCount(posts) {
  try {
    const lastSeen = await SecureStore.getItemAsync(LAST_SEEN_KEY);
    if (!lastSeen || !posts?.length) return 0;
    const lastSeenDate = new Date(lastSeen);
    return posts.filter((p) => new Date(p.created_at) > lastSeenDate).length;
  } catch {
    return 0;
  }
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerTitle: {
    ...typography.h1,
    color: colors.text,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  list: {
    paddingVertical: spacing.sm,
  },
});
