import React from 'react';
import { colors } from '../../theme.js';

export default function ConfirmDialog({ open, title, message, confirmLabel, danger, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div style={styles.overlay} onClick={onCancel}>
      <div style={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <h3 style={styles.title}>{title}</h3>
        <p style={styles.message}>{message}</p>
        <div style={styles.actions}>
          <button style={styles.cancelBtn} onClick={onCancel}>
            Cancel
          </button>
          <button
            style={{
              ...styles.confirmBtn,
              background: danger ? colors.danger : colors.accent,
            }}
            onClick={onConfirm}
          >
            {confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  dialog: {
    background: colors.surface,
    borderRadius: 14,
    padding: '24px 28px',
    maxWidth: 380,
    width: '90%',
    boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
  },
  title: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: colors.text,
  },
  message: {
    margin: '10px 0 20px',
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 1.5,
  },
  actions: {
    display: 'flex',
    gap: 10,
    justifyContent: 'flex-end',
  },
  cancelBtn: {
    padding: '8px 18px',
    fontSize: 14,
    fontWeight: 600,
    color: colors.textMuted,
    background: colors.surfaceAlt,
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    cursor: 'pointer',
  },
  confirmBtn: {
    padding: '8px 18px',
    fontSize: 14,
    fontWeight: 600,
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
  },
};
