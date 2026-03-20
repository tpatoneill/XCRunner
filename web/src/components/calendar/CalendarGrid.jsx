import DayCell from './DayCell';
import { DAY_NAMES } from '../../../../shared/constants';
import { colors } from '../../theme';

export default function CalendarGrid({
  assignments,
  weekNum,
  editable,
  onComplete,
  onUncomplete,
  onRemove,
  onDrop,
  loading,
}) {
  // Build a lookup: dayOfWeek → assignment
  const dayMap = {};
  if (assignments) {
    for (const a of assignments) {
      dayMap[a.day_of_week] = a;
    }
  }

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: colors.textMuted, fontSize: 14 }}>
        Loading week...
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: 8,
      }}
    >
      {DAY_NAMES.map((_, i) => {
        const dow = i + 1;
        return (
          <DayCell
            key={dow}
            dayOfWeek={dow}
            assignment={dayMap[dow] || null}
            editable={editable}
            weekNum={weekNum}
            onComplete={onComplete}
            onUncomplete={onUncomplete}
            onRemove={onRemove}
            onDrop={onDrop}
          />
        );
      })}
    </div>
  );
}
