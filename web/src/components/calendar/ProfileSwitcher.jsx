import { colors } from '../../theme';

export default function ProfileSwitcher({
  currentProfile,
  teamMembers,
  viewingId,
  onSwitch,
  onBackToMine,
}) {
  const isViewingOther = viewingId && viewingId !== currentProfile?.id;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <select
        value={viewingId || currentProfile?.id || ''}
        onChange={(e) => onSwitch(e.target.value)}
        style={{
          padding: '6px 12px',
          borderRadius: 6,
          border: `1px solid ${colors.border}`,
          background: colors.surface,
          color: colors.text,
          fontSize: 13,
          cursor: 'pointer',
        }}
      >
        {teamMembers.map((m) => (
          <option key={m.id} value={m.id}>
            {m.display_name || m.full_name || m.id}
            {m.id === currentProfile?.id ? ' (You)' : ''}
          </option>
        ))}
      </select>

      {isViewingOther && (
        <button
          onClick={onBackToMine}
          style={{
            padding: '6px 14px',
            borderRadius: 6,
            border: `1px solid ${colors.accent}`,
            background: colors.accentLight,
            color: colors.accent,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Back to my calendar
        </button>
      )}
    </div>
  );
}
