import { useState, useCallback } from 'react';
import { generateWeek } from '../../../../shared/utils/generator';
import { colors } from '../../theme';

const TYPE_COLORS = {
  base: colors.accent,
  tempo: '#D97706',
  long: '#7C3AED',
  rest: colors.textMuted,
};

export default function GenerateModal({ tierId, onApply, onClose }) {
  const [preview, setPreview] = useState(() => generateWeek(tierId || 'novice'));

  const reshuffle = useCallback(() => {
    setPreview(generateWeek(tierId || 'novice'));
  }, [tierId]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: colors.surface,
          borderRadius: 14,
          padding: 24,
          width: '90%',
          maxWidth: 640,
          maxHeight: '80vh',
          overflowY: 'auto',
          boxShadow: '0 12px 40px rgba(0,0,0,0.18)',
        }}
      >
        <h2 style={{ fontSize: 18, fontWeight: 700, color: colors.text, marginBottom: 4 }}>
          Generate Week Preview
        </h2>
        <p style={{ fontSize: 13, color: colors.textMuted, marginBottom: 16 }}>
          Total: {preview.total} miles
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 20 }}>
          {preview.days.map((day) => (
            <div
              key={day.dayOfWeek}
              style={{
                background: day.type === 'rest' ? colors.surfaceAlt : colors.surface,
                border: `1px solid ${colors.border}`,
                borderTop: `3px solid ${TYPE_COLORS[day.type] || colors.textMuted}`,
                borderRadius: 8,
                padding: 10,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: colors.textMuted, textTransform: 'uppercase', marginBottom: 6 }}>
                {day.dayName.slice(0, 3)}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: colors.text, marginBottom: 2 }}>
                {day.type === 'rest' ? 'Rest' : day.type.charAt(0).toUpperCase() + day.type.slice(1)}
              </div>
              <div style={{ fontSize: 12, color: colors.textMuted }}>
                {day.miles > 0 ? `${day.miles} mi` : '--'}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              border: `1px solid ${colors.border}`,
              background: colors.surface,
              color: colors.textMuted,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={reshuffle}
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              border: `1px solid ${colors.border}`,
              background: colors.surfaceAlt,
              color: colors.text,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reshuffle
          </button>
          <button
            onClick={() => onApply(preview)}
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              border: 'none',
              background: '#7C3AED',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
