import { colors } from '../../theme';
import { WEEK_RANGE } from '../../../../shared/constants';

const weeks = [];
for (let i = WEEK_RANGE.min; i <= WEEK_RANGE.max; i++) weeks.push(i);

export default function WeekTabs({ selectedWeek, onSelectWeek }) {
  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
      {weeks.map((w) => {
        const active = w === selectedWeek;
        return (
          <button
            key={w}
            onClick={() => onSelectWeek(w)}
            style={{
              padding: '6px 14px',
              borderRadius: 6,
              border: active ? `2px solid ${colors.accent}` : `1px solid ${colors.border}`,
              background: active ? colors.accentLight : colors.surface,
              color: active ? colors.accent : colors.textMuted,
              fontWeight: active ? 700 : 500,
              fontSize: 13,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            Wk {w}
          </button>
        );
      })}
    </div>
  );
}
