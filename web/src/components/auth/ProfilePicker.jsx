import React from 'react';
import { colors } from '../../theme.js';

const DEFAULT_EMOJIS = [
  '\uD83C\uDFC3', '\uD83D\uDC1D', '\uD83E\uDD85', '\uD83D\uDC22',
  '\uD83D\uDC3A', '\uD83E\uDD8A', '\uD83D\uDC3B', '\uD83E\uDD81',
  '\u26A1', '\uD83C\uDF1F', '\uD83D\uDD25', '\uD83C\uDF3F',
];

function getInitials(name) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function avatarColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 45%, 55%)`;
}

export default function ProfilePicker({ members, onSelect }) {
  return (
    <div style={styles.wrapper}>
      <h2 style={styles.heading}>Who's logging in?</h2>
      <div style={styles.grid}>
        {members.map((member, i) => {
          const emoji = member.avatar_emoji || DEFAULT_EMOJIS[i % DEFAULT_EMOJIS.length];
          const hasPhoto = !!member.avatar_url;

          return (
            <button
              key={member.id}
              style={styles.card}
              onClick={() => onSelect(member)}
              aria-label={`Select ${member.name}`}
            >
              <div
                style={{
                  ...styles.avatar,
                  background: hasPhoto ? `url(${member.avatar_url}) center/cover` : avatarColor(member.name),
                }}
              >
                {!hasPhoto && (
                  <span style={styles.avatarText}>
                    {member.avatar_emoji ? emoji : getInitials(member.name)}
                  </span>
                )}
              </div>
              <span style={styles.name}>{member.name}</span>
              {member.role === 'coach' && (
                <span style={styles.badge}>Coach</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    maxWidth: 480,
  },
  heading: {
    margin: '0 0 20px',
    fontSize: 22,
    fontWeight: 700,
    color: colors.text,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
    gap: 16,
    width: '100%',
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 14,
    cursor: 'pointer',
    transition: 'box-shadow 0.15s, transform 0.15s',
    outline: 'none',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: 700,
    color: '#fff',
    userSelect: 'none',
  },
  name: {
    fontSize: 13,
    fontWeight: 600,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 1.2,
    wordBreak: 'break-word',
  },
  badge: {
    fontSize: 10,
    fontWeight: 700,
    color: colors.accent,
    background: colors.accentLight,
    padding: '2px 8px',
    borderRadius: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
};
