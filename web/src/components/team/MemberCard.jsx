import React from 'react';
import { colors, TIER_STYLES } from '../../theme.js';

export default function MemberCard({ member, stats, isCoach, isSelf, onMakeCoach, onRemove }) {
  const tier = stats?.tier;
  const tierStyle = tier ? TIER_STYLES[tier.id] || TIER_STYLES.novice : TIER_STYLES.novice;
  const tierLabel = tier?.label || 'Novice';

  const totalMiles = stats?.totalMiles ?? 0;
  const avgPerWeek = stats?.avgMilesPerWeek ?? 0;

  // Avatar: use avatar_url if present, otherwise show emoji on colored bg
  const hasPhoto = member.avatar_url && !member.avatar_url.includes('undefined');
  const emoji = member.avatar_emoji || '\uD83C\uDFC3';
  const avatarBg = member.avatar_color || colors.accentLight;

  return (
    <div style={styles.card}>
      <div style={styles.cardInner}>
        {/* Avatar */}
        {hasPhoto ? (
          <img src={member.avatar_url} alt={member.name} style={styles.avatarImg} />
        ) : (
          <div style={{ ...styles.avatarEmoji, background: avatarBg }}>
            {emoji}
          </div>
        )}

        {/* Info */}
        <div style={styles.info}>
          <div style={styles.nameRow}>
            <span style={styles.name}>{member.name}</span>
            {member.role === 'coach' && (
              <span style={styles.coachBadge}>Coach</span>
            )}
          </div>

          {/* Tier badge */}
          <span
            style={{
              ...styles.tierBadge,
              background: tierStyle.bg,
              color: tierStyle.color,
              border: tierStyle.border || 'none',
            }}
          >
            {tierLabel}
          </span>

          {/* Stats */}
          <div style={styles.statsRow}>
            <span style={styles.stat}>{totalMiles.toFixed(1)} mi total</span>
            <span style={styles.statDivider}> | </span>
            <span style={styles.stat}>{avgPerWeek.toFixed(1)} mi/wk</span>
          </div>
        </div>
      </div>

      {/* Coach controls */}
      {isCoach && !isSelf && (
        <div style={styles.controls}>
          <button style={styles.makeCoachBtn} onClick={() => onMakeCoach(member)}>
            Make coach
          </button>
          <button style={styles.removeBtn} onClick={() => onRemove(member)}>
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  cardInner: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  avatarImg: {
    width: 48,
    height: 48,
    borderRadius: '50%',
    objectFit: 'cover',
    flexShrink: 0,
  },
  avatarEmoji: {
    width: 48,
    height: 48,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 22,
    flexShrink: 0,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: 600,
    color: colors.text,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  coachBadge: {
    fontSize: 11,
    fontWeight: 700,
    color: colors.accent,
    background: colors.accentLight,
    padding: '2px 8px',
    borderRadius: 6,
    whiteSpace: 'nowrap',
  },
  tierBadge: {
    display: 'inline-block',
    fontSize: 11,
    fontWeight: 700,
    padding: '2px 10px',
    borderRadius: 10,
    marginBottom: 4,
  },
  statsRow: {
    display: 'flex',
    alignItems: 'center',
    fontSize: 13,
    color: colors.textMuted,
  },
  stat: {
    whiteSpace: 'nowrap',
  },
  statDivider: {
    color: colors.border,
    margin: '0 2px',
  },
  controls: {
    display: 'flex',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTop: `1px solid ${colors.border}`,
  },
  makeCoachBtn: {
    fontSize: 13,
    fontWeight: 600,
    color: colors.accent,
    background: colors.accentLight,
    border: 'none',
    borderRadius: 8,
    padding: '6px 14px',
    cursor: 'pointer',
  },
  removeBtn: {
    fontSize: 13,
    fontWeight: 600,
    color: colors.danger,
    background: colors.dangerLight,
    border: 'none',
    borderRadius: 8,
    padding: '6px 14px',
    cursor: 'pointer',
  },
};
