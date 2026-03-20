import { colors } from '../../theme';
import PollDisplay from './PollDisplay';

function formatTimestamp(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (isToday) return `Today ${timeStr}`;

  // Check if same week (within 7 days)
  if (diffHr < 168) {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    return `${dayName} ${timeStr}`;
  }

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function Avatar({ profile, size = 34 }) {
  const name = profile?.name || '?';
  const initial = name.charAt(0).toUpperCase();

  if (profile?.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt={name}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <div style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: colors.accentLight,
      color: colors.accent,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 700,
      fontSize: size * 0.42,
      flexShrink: 0,
    }}>
      {initial}
    </div>
  );
}

export default function PostCard({ post }) {
  const profile = post.profiles || {};
  const isShoutout = post.type === 'shoutout';
  const isPhoto = post.type === 'photo';
  const isPoll = post.type === 'poll';

  // Shoutout card
  if (isShoutout) {
    return (
      <div style={{
        background: colors.successLight,
        border: `1px solid ${colors.success}33`,
        borderRadius: 12,
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        <span style={{ fontSize: 20 }} role="img" aria-label="runner">
          {'\u{1F3C3}'}
        </span>
        <div style={{ flex: 1 }}>
          <span style={{
            fontWeight: 600,
            color: colors.text,
            fontSize: 14,
          }}>
            {profile.name || 'Someone'}
          </span>
          <span style={{
            color: colors.text,
            fontSize: 14,
          }}>
            {' '}{post.content}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      gap: 10,
      alignItems: 'flex-start',
    }}>
      <Avatar profile={profile} />

      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 8,
          marginBottom: 2,
        }}>
          <span style={{
            fontWeight: 600,
            fontSize: 14,
            color: colors.text,
          }}>
            {profile.name || 'Unknown'}
          </span>
          <span style={{
            fontSize: 12,
            color: colors.textMuted,
          }}>
            {formatTimestamp(post.created_at)}
          </span>
        </div>

        {/* Text content */}
        {!isPoll && post.content && (
          <div style={{
            fontSize: 14,
            color: colors.text,
            lineHeight: 1.45,
            wordBreak: 'break-word',
          }}>
            {post.content}
          </div>
        )}

        {/* Photo */}
        {isPhoto && post.photo_url && (
          <img
            src={post.photo_url}
            alt={post.content || 'Photo'}
            style={{
              marginTop: 8,
              width: '100%',
              maxHeight: 400,
              objectFit: 'cover',
              borderRadius: 10,
              display: 'block',
            }}
          />
        )}

        {/* Poll */}
        {isPoll && <PollDisplay post={post} />}
      </div>
    </div>
  );
}
