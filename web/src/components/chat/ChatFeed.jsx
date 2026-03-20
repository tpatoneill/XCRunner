import { useRef, useEffect } from 'react';
import { colors } from '../../theme';
import PostCard from './PostCard';

export default function ChatFeed({ posts, loading }) {
  const bottomRef = useRef(null);
  const containerRef = useRef(null);
  const prevCountRef = useRef(0);

  // Auto-scroll to bottom when new posts arrive (if user is near bottom)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isNewPost = posts.length > prevCountRef.current;
    prevCountRef.current = posts.length;

    if (!isNewPost) {
      // On first load, scroll to bottom
      if (posts.length > 0) {
        bottomRef.current?.scrollIntoView();
      }
      return;
    }

    // Check if near bottom (within 150px)
    const distFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    if (distFromBottom < 150) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [posts]);

  // Scroll to bottom on initial load
  useEffect(() => {
    if (!loading && posts.length > 0) {
      bottomRef.current?.scrollIntoView();
    }
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  // Posts come from store newest-first; reverse to show newest at bottom
  const ordered = [...posts].reverse();

  return (
    <div
      ref={containerRef}
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px 16px 8px',
      }}
    >
      {loading && posts.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: 40,
          color: colors.textMuted,
          fontSize: 14,
        }}>
          Loading messages...
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: 40,
          color: colors.textMuted,
          fontSize: 14,
        }}>
          No messages yet. Start the conversation!
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {ordered.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      <div ref={bottomRef} />
    </div>
  );
}
