import { colors } from '../../theme';

export default function PhotoPreview({ file, onCancel, onSend, caption, onCaptionChange, sending }) {
  const previewUrl = file ? URL.createObjectURL(file) : null;

  if (!file) return null;

  return (
    <div style={{
      position: 'absolute',
      bottom: '100%',
      left: 0,
      right: 0,
      background: colors.surface,
      borderTop: `1px solid ${colors.border}`,
      borderBottom: `1px solid ${colors.border}`,
      padding: 12,
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>
          Photo Preview
        </span>
        <button
          onClick={onCancel}
          style={{
            background: 'none',
            border: 'none',
            color: colors.textMuted,
            cursor: 'pointer',
            fontSize: 18,
            padding: '2px 6px',
            lineHeight: 1,
          }}
        >
          &times;
        </button>
      </div>

      <img
        src={previewUrl}
        alt="Preview"
        style={{
          maxHeight: 200,
          width: '100%',
          objectFit: 'contain',
          borderRadius: 8,
          background: colors.surfaceAlt,
        }}
      />

      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={caption}
          onChange={(e) => onCaptionChange(e.target.value)}
          placeholder="Add a caption..."
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 20,
            border: `1px solid ${colors.border}`,
            fontSize: 14,
            outline: 'none',
            background: colors.surfaceAlt,
            color: colors.text,
          }}
        />
        <button
          onClick={onSend}
          disabled={sending}
          style={{
            background: colors.accent,
            color: '#fff',
            border: 'none',
            borderRadius: 20,
            padding: '8px 16px',
            fontSize: 14,
            fontWeight: 600,
            cursor: sending ? 'default' : 'pointer',
            opacity: sending ? 0.6 : 1,
          }}
        >
          {sending ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
