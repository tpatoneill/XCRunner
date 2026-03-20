import React, { useState } from 'react';
import { colors } from '../../theme.js';
import { supabase } from '../../../../shared/api/supabase.js';
import { hashPin } from '../../../../shared/utils/pins.js';
import { register } from '../../../../shared/api/auth.js';
import useTeamStore from '../../../../shared/store/useTeamStore.js';
import useAuthStore from '../../../../shared/store/useAuthStore.js';

const EMOJIS = ['\uD83C\uDFC3', '\uD83E\uDDD1\u200D\uD83C\uDFED', '\u26A1', '\uD83D\uDD25', '\uD83C\uDF1F', '\uD83D\uDE80', '\uD83C\uDF3F', '\uD83C\uDFC5', '\uD83D\uDCAA', '\uD83E\uDD85'];
const AVATAR_COLORS = ['#E6F1FB', '#EAF3DE', '#FCEBEB', '#FFF3DB', '#F3E8FF', '#E8F8F5', '#FDE8EF', '#E8EAF6'];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function AddMemberModal({ open, onClose }) {
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const team = useAuthStore((s) => s.team);
  const addMember = useTeamStore((s) => s.addMember);
  const loadTeam = useAuthStore((s) => s.loadTeam);

  const resetForm = () => {
    setName('');
    setPin('');
    setPinConfirm('');
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) return setError('Name is required.');
    if (pin.length !== 4 || !/^\d{4}$/.test(pin))
      return setError('PIN must be exactly 4 digits.');
    if (pin !== pinConfirm) return setError('PINs do not match.');

    setSubmitting(true);
    try {
      // 1. Create the profile row
      const pinHash = hashPin(pin);
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .insert({
          name: name.trim(),
          pin_hash: pinHash,
          role: 'member',
          avatar_emoji: randomFrom(EMOJIS),
          avatar_color: randomFrom(AVATAR_COLORS),
        })
        .select()
        .single();
      if (profileErr) throw profileErr;

      // 2. Register auth account for this profile
      await register(profile.id, pin);

      // 3. Add to team
      await addMember(team.id, profile.id);

      // 4. Refresh team members in auth store
      await loadTeam(team.id);

      handleClose();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div style={styles.overlay} onClick={handleClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h3 style={styles.title}>Add Member</h3>
          <button style={styles.closeBtn} onClick={handleClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Name</label>
          <input
            style={styles.input}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex Johnson"
            autoFocus
          />

          <label style={styles.label}>4-digit PIN</label>
          <input
            style={styles.input}
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="----"
          />

          <label style={styles.label}>Confirm PIN</label>
          <input
            style={styles.input}
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pinConfirm}
            onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="----"
          />

          {error && <p style={styles.error}>{error}</p>}

          <button type="submit" style={styles.submitBtn} disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Member'}
          </button>
        </form>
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
  modal: {
    background: colors.surface,
    borderRadius: 14,
    padding: '24px 28px 28px',
    maxWidth: 400,
    width: '90%',
    boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: colors.text,
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: 24,
    color: colors.textMuted,
    cursor: 'pointer',
    padding: '0 4px',
    lineHeight: 1,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: colors.textMuted,
    marginTop: 8,
  },
  input: {
    padding: '10px 12px',
    fontSize: 15,
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    outline: 'none',
    background: colors.surface,
    color: colors.text,
    marginTop: 4,
  },
  error: {
    margin: '8px 0 0',
    fontSize: 13,
    color: colors.danger,
    textAlign: 'center',
  },
  submitBtn: {
    marginTop: 16,
    padding: '12px 0',
    fontSize: 15,
    fontWeight: 600,
    color: '#fff',
    background: colors.accent,
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
  },
};
