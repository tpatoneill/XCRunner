import React, { useState, useEffect, useCallback, useRef } from 'react';
import { colors } from '../../theme.js';

// Inject keyframe animations once
const STYLE_ID = 'xcr-pin-keypad-styles';
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const styleTag = document.createElement('style');
  styleTag.id = STYLE_ID;
  styleTag.textContent = `
    @keyframes xcr-shake {
      0%, 100% { transform: translateX(0); }
      10%, 50%, 90% { transform: translateX(-6px); }
      30%, 70% { transform: translateX(6px); }
    }
    @keyframes xcr-pop {
      0% { transform: scale(1); }
      50% { transform: scale(1.2); }
      100% { transform: scale(1); }
    }
    @keyframes xcr-flash-green {
      0% { opacity: 0; }
      30% { opacity: 1; }
      100% { opacity: 0; }
    }
    .xcr-dot-shake {
      animation: xcr-shake 0.5s ease-in-out;
    }
    .xcr-dot-pop {
      animation: xcr-pop 0.15s ease-out;
    }
    .xcr-keypad-btn:active {
      transform: scale(0.92);
      background: ${colors.surfaceAlt} !important;
    }
  `;
  document.head.appendChild(styleTag);
}

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'del'],
];

export default function PinKeypad({ profile, onSuccess, onBack }) {
  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState('idle'); // idle | error | success
  const [latestDot, setLatestDot] = useState(-1);
  const lockRef = useRef(false);

  // Reset state when profile changes
  useEffect(() => {
    setDigits('');
    setStatus('idle');
    setLatestDot(-1);
    lockRef.current = false;
  }, [profile?.id]);

  const handleKey = useCallback(
    (key) => {
      if (lockRef.current) return;

      if (key === 'del') {
        setDigits((prev) => prev.slice(0, -1));
        setStatus('idle');
        return;
      }

      setDigits((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + key;
        setLatestDot(next.length - 1);
        return next;
      });
    },
    [],
  );

  // Auto-submit when 4 digits entered
  useEffect(() => {
    if (digits.length !== 4) return;

    const timer = setTimeout(async () => {
      lockRef.current = true;
      try {
        await onSuccess(digits);
        setStatus('success');
      } catch {
        setStatus('error');
        setTimeout(() => {
          setDigits('');
          setStatus('idle');
          lockRef.current = false;
        }, 1000);
      }
    }, 120);

    return () => clearTimeout(timer);
  }, [digits, onSuccess]);

  // Keyboard support
  useEffect(() => {
    const handler = (e) => {
      if (/^[0-9]$/.test(e.key)) handleKey(e.key);
      else if (e.key === 'Backspace') handleKey('del');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleKey]);

  const dotColor =
    status === 'error'
      ? colors.danger
      : status === 'success'
        ? colors.success
        : colors.accent;

  const dotsContainerClass =
    status === 'error' ? 'xcr-dot-shake' : '';

  return (
    <div style={styles.wrapper}>
      {/* Back button */}
      <button style={styles.backBtn} onClick={onBack} aria-label="Go back">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M12 4L6 10L12 16" stroke={colors.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Profile info */}
      <div style={styles.profileInfo}>
        <div style={{
          ...styles.avatarSmall,
          background: profile?.avatar_url
            ? `url(${profile.avatar_url}) center/cover`
            : hslFromName(profile?.name || ''),
        }}>
          {!profile?.avatar_url && (
            <span style={styles.avatarInitials}>
              {getInitials(profile?.name || '?')}
            </span>
          )}
        </div>
        <span style={styles.profileName}>{profile?.name}</span>
      </div>

      {/* Dots */}
      <div className={dotsContainerClass} style={styles.dotsRow}>
        {[0, 1, 2, 3].map((i) => {
          const filled = i < digits.length;
          const isLatest = filled && i === latestDot && status === 'idle';
          return (
            <div
              key={i}
              className={isLatest ? 'xcr-dot-pop' : ''}
              style={{
                ...styles.dot,
                background: filled ? dotColor : 'transparent',
                borderColor: dotColor,
              }}
            />
          );
        })}
      </div>

      {status === 'error' && (
        <p style={styles.errorText}>Wrong PIN</p>
      )}

      {/* Keypad grid */}
      <div style={styles.keypad}>
        {KEYS.flat().map((key, i) => {
          if (key === '') {
            return <div key={i} style={styles.emptyCell} />;
          }
          if (key === 'del') {
            return (
              <button
                key={i}
                className="xcr-keypad-btn"
                style={styles.keyBtn}
                onClick={() => handleKey('del')}
                aria-label="Delete"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M9 18L15 12L9 6" stroke={colors.text} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 12 12)" />
                  <line x1="20" y1="12" x2="10" y2="12" stroke={colors.text} strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            );
          }
          return (
            <button
              key={i}
              className="xcr-keypad-btn"
              style={styles.keyBtn}
              onClick={() => handleKey(key)}
            >
              <span style={styles.keyLabel}>{key}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function getInitials(name) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function hslFromName(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `hsl(${Math.abs(hash) % 360}, 45%, 55%)`;
}

const KEYPAD_SIZE = 72;

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    top: 0,
    left: 0,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 8,
    borderRadius: 8,
  },
  profileInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  avatarSmall: {
    width: 56,
    height: 56,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 20,
    fontWeight: 700,
    color: '#fff',
  },
  profileName: {
    fontSize: 17,
    fontWeight: 600,
    color: colors.text,
  },
  dotsRow: {
    display: 'flex',
    gap: 16,
    marginBottom: 8,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: '50%',
    border: '2.5px solid',
    transition: 'background 0.15s, border-color 0.15s',
  },
  errorText: {
    margin: '4px 0 0',
    fontSize: 13,
    fontWeight: 600,
    color: colors.danger,
    height: 20,
  },
  keypad: {
    display: 'grid',
    gridTemplateColumns: `repeat(3, ${KEYPAD_SIZE}px)`,
    gap: 12,
    marginTop: 16,
  },
  keyBtn: {
    width: KEYPAD_SIZE,
    height: KEYPAD_SIZE,
    borderRadius: '50%',
    border: `1px solid ${colors.border}`,
    background: colors.surface,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.1s, background 0.1s',
    outline: 'none',
  },
  keyLabel: {
    fontSize: 26,
    fontWeight: 500,
    color: colors.text,
    userSelect: 'none',
  },
  emptyCell: {
    width: KEYPAD_SIZE,
    height: KEYPAD_SIZE,
  },
};
