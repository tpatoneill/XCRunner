import { useEffect } from 'react';
import { colors } from '../theme';
import useAuthStore from '../../../shared/store/useAuthStore';
import useChatStore from '../../../shared/store/useChatStore';
import ChatFeed from '../components/chat/ChatFeed';
import Composer from '../components/chat/Composer';

export default function ChatPage() {
  const team = useAuthStore((s) => s.team);
  const posts = useChatStore((s) => s.posts);
  const loading = useChatStore((s) => s.loading);
  const loadPosts = useChatStore((s) => s.loadPosts);
  const subscribeToChat = useChatStore((s) => s.subscribeToChat);

  const teamId = team?.id;

  // Load posts and subscribe to realtime on mount
  useEffect(() => {
    if (!teamId) return;

    loadPosts(teamId);
    const unsubscribe = subscribeToChat(teamId);

    return () => {
      unsubscribe();
    };
  }, [teamId, loadPosts, subscribeToChat]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: colors.pageBg,
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px',
        borderBottom: `1px solid ${colors.border}`,
        background: colors.surface,
      }}>
        <h1 style={{
          margin: 0,
          fontSize: 20,
          fontWeight: 700,
          color: colors.text,
        }}>
          Team Chat
        </h1>
        {team && (
          <div style={{
            fontSize: 13,
            color: colors.textMuted,
            marginTop: 2,
          }}>
            {team.name}
          </div>
        )}
      </div>

      {/* Feed */}
      <ChatFeed posts={posts} loading={loading} />

      {/* Composer */}
      <Composer />
    </div>
  );
}
