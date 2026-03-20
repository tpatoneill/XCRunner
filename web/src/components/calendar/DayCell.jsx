import { useState } from 'react';
import { colors } from '../../theme';
import { DAY_NAMES } from '../../../../shared/constants';

const TYPE_COLORS = {
  base: colors.accent,
  tempo: '#D97706',
  long: '#7C3AED',
  rest: colors.textMuted,
};

export default function DayCell({
  dayOfWeek,
  assignment,
  editable,
  weekNum,
  onComplete,
  onUncomplete,
  onRemove,
  onDrop,
}) {
  const [dragOver, setDragOver] = useState(null); // 'library' | 'cal' | null

  const workout = assignment?.workouts;
  const completed = assignment?.completed;
  const dayName = DAY_NAMES[dayOfWeek - 1];
  const shortDay = dayName.slice(0, 3);

  // Drag source handlers (calendar day → calendar day swap)
  const handleDragStart = (e) => {
    if (!editable || !workout) return;
    e.dataTransfer.setData('application/json', JSON.stringify({ type: 'cal', wk: weekNum, dow: dayOfWeek }));
    e.dataTransfer.effectAllowed = 'move';
  };

  // Drop target handlers
  const handleDragOver = (e) => {
    if (!editable) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    // Detect source type from the drag data types
    try {
      // We can't read data during dragover in HTML5 DnD, so we use a flag from the event
      // Instead, check if we set a custom type
      const types = Array.from(e.dataTransfer.types);
      if (types.includes('application/json')) {
        // We'll determine library vs cal in the drop handler; for visual feedback
        // use a generic highlight. We'll refine by storing source type in a data attribute.
        setDragOver('generic');
      }
    } catch {
      setDragOver('generic');
    }
  };

  const handleDragLeave = () => setDragOver(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(null);
    if (!editable) return;

    try {
      const payload = JSON.parse(e.dataTransfer.getData('application/json'));
      onDrop(dayOfWeek, payload);
    } catch {
      // ignore invalid drops
    }
  };

  const borderColor = dragOver
    ? colors.accent
    : completed
      ? colors.success
      : colors.border;

  const borderStyle = dragOver ? 'dashed' : 'solid';

  return (
    <div
      draggable={editable && !!workout && !completed}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        background: completed ? colors.successLight : colors.surface,
        border: `2px ${borderStyle} ${borderColor}`,
        borderRadius: 10,
        padding: 12,
        minHeight: 120,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        cursor: editable && workout && !completed ? 'grab' : 'default',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        boxShadow: dragOver ? `0 0 0 3px ${colors.accentLight}` : 'none',
        position: 'relative',
      }}
    >
      {/* Day header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: colors.textMuted, textTransform: 'uppercase' }}>
          {shortDay}
        </span>
        {editable && workout && !completed && (
          <span style={{ fontSize: 14, color: colors.textMuted, cursor: 'grab', userSelect: 'none' }} title="Drag to swap">
            ⠿
          </span>
        )}
      </div>

      {/* Workout content */}
      {workout ? (
        <>
          <div
            style={{
              width: 32,
              height: 3,
              borderRadius: 2,
              background: workout.color || TYPE_COLORS[workout.type] || colors.accent,
            }}
          />
          <span style={{ fontSize: 14, fontWeight: 600, color: colors.text, lineHeight: 1.3 }}>
            {workout.name}
          </span>
          <span style={{ fontSize: 12, color: colors.textMuted }}>
            {workout.duration}{workout.distance ? ` · ${workout.distance} mi` : ''}
          </span>
          {workout.notes && (
            <span style={{ fontSize: 11, color: colors.textMuted, fontStyle: 'italic', lineHeight: 1.3 }}>
              {workout.notes}
            </span>
          )}

          {editable && (
            <div style={{ marginTop: 'auto', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {completed ? (
                <button
                  onClick={() => onUncomplete(dayOfWeek)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: `1px solid ${colors.textMuted}`,
                    background: 'transparent',
                    color: colors.textMuted,
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Undo complete
                </button>
              ) : (
                <button
                  onClick={() => onComplete(dayOfWeek)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: `1px solid ${colors.success}`,
                    background: 'transparent',
                    color: colors.success,
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Complete
                </button>
              )}
              <button
                onClick={() => onRemove(dayOfWeek)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: `1px solid ${colors.danger}`,
                  background: 'transparent',
                  color: colors.danger,
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Remove
              </button>
            </div>
          )}
        </>
      ) : (
        <span style={{ fontSize: 13, color: colors.textMuted, marginTop: 8, fontStyle: 'italic' }}>
          {editable ? 'Drop a workout here' : 'Rest day'}
        </span>
      )}
    </div>
  );
}
