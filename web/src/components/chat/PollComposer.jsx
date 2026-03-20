import { useState } from 'react';
import { colors } from '../../theme';

export default function PollComposer({ onSubmit, onCancel, sending }) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);

  const updateOption = (index, value) => {
    const next = [...options];
    next[index] = value;
    setOptions(next);
  };

  const addOption = () => {
    if (options.length < 6) {
      setOptions([...options, '']);
    }
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const canSubmit =
    question.trim() &&
    options.filter((o) => o.trim()).length >= 2 &&
    !sending;

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit(question.trim(), options.filter((o) => o.trim()));
  };

  const inputStyle = {
    width: '100%',
    padding: '8px 12px',
    borderRadius: 8,
    border: `1px solid ${colors.border}`,
    fontSize: 14,
    outline: 'none',
    background: colors.surface,
    color: colors.text,
    boxSizing: 'border-box',
  };

  return (
    <div style={{
      position: 'absolute',
      bottom: '100%',
      left: 0,
      right: 0,
      background: colors.surface,
      borderTop: `1px solid ${colors.border}`,
      padding: 14,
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
          Create Poll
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

      <input
        type="text"
        placeholder="Ask a question..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        style={inputStyle}
      />

      {options.map((opt, i) => (
        <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            type="text"
            placeholder={`Option ${i + 1}`}
            value={opt}
            onChange={(e) => updateOption(i, e.target.value)}
            style={{ ...inputStyle, flex: 1 }}
          />
          {options.length > 2 && (
            <button
              onClick={() => removeOption(i)}
              style={{
                background: 'none',
                border: 'none',
                color: colors.textMuted,
                cursor: 'pointer',
                fontSize: 16,
                padding: '2px 6px',
                lineHeight: 1,
              }}
            >
              &times;
            </button>
          )}
        </div>
      ))}

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        {options.length < 6 && (
          <button
            onClick={addOption}
            style={{
              background: 'none',
              border: 'none',
              color: colors.accent,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 600,
              padding: 0,
            }}
          >
            + Add option
          </button>
        )}
        <div style={{ flex: 1 }} />
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          style={{
            background: canSubmit ? colors.accent : colors.border,
            color: canSubmit ? '#fff' : colors.textMuted,
            border: 'none',
            borderRadius: 8,
            padding: '8px 18px',
            fontSize: 14,
            fontWeight: 600,
            cursor: canSubmit ? 'pointer' : 'default',
          }}
        >
          {sending ? 'Creating...' : 'Create Poll'}
        </button>
      </div>
    </div>
  );
}
