import { useState, useEffect } from 'react';
import { getWorkouts } from '../../../../shared/api/workouts';
import { colors } from '../../theme';

const TYPE_COLORS = {
  base: colors.accent,
  tempo: '#D97706',
  long: '#7C3AED',
  rest: colors.textMuted,
};

export default function LibraryStrip({ editable }) {
  const [workouts, setWorkouts] = useState([]);

  useEffect(() => {
    getWorkouts().then(setWorkouts).catch(() => {});
  }, []);

  if (!editable || workouts.length === 0) return null;

  const handleDragStart = (e, workout) => {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ type: 'library', id: workout.id })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div style={{ marginTop: 16 }}>
      <h3 style={{ fontSize: 13, fontWeight: 700, color: colors.textMuted, textTransform: 'uppercase', marginBottom: 8 }}>
        Workout Library
      </h3>
      <div
        style={{
          display: 'flex',
          gap: 10,
          overflowX: 'auto',
          paddingBottom: 8,
        }}
      >
        {workouts.map((w) => (
          <div
            key={w.id}
            draggable
            onDragStart={(e) => handleDragStart(e, w)}
            style={{
              minWidth: 170,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderTop: `3px solid ${w.color || TYPE_COLORS[w.type] || colors.accent}`,
              borderRadius: 8,
              padding: '10px 12px',
              cursor: 'grab',
              flexShrink: 0,
              transition: 'box-shadow 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none'; }}
          >
            <div style={{ fontSize: 14, fontWeight: 600, color: colors.text, marginBottom: 2 }}>
              {w.name}
            </div>
            <div style={{ fontSize: 12, color: colors.textMuted, marginBottom: 2 }}>
              {w.duration}{w.distance ? ` · ${w.distance} mile${w.distance !== 1 ? 's' : ''}` : ''}
            </div>
            <div style={{ fontSize: 11, color: colors.textMuted, fontStyle: 'italic' }}>
              {w.notes || w.pace || ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
