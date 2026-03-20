import React, { useState } from 'react';
import { colors } from '../../theme.js';
import { hashPin } from '../../../../shared/utils/pins.js';
import { registerAndCreateProfile } from '../../../../shared/api/auth.js';
import { createTeam } from '../../../../shared/api/teams.js';
import useAuthStore from '../../../../shared/store/useAuthStore.js';

export default function CreateTeamForm() {
  const [teamName, setTeamName] = useState('');
  const [yourName, setYourName] = useState('');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const login = useAuthStore((s) => s.login);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!teamName.trim()) return setError('Team name is required.');
    if (!yourName.trim()) return setError('Your name is required.');
    if (pin.length !== 4 || !/^\d{4}$/.test(pin))
      return setError('PIN must be exactly 4 digits.');
    if (pin !== pinConfirm) return setError('PINs do not match.');

    setSubmitting(true);
    try {
      // 1. Generate a profile ID client-side
      const profileId = crypto.randomUUID();
      const pinHash = hashPin(pin);

      // 2. Sign up + create profile in one call (auth first, then insert)
      const { session, profile } = await registerAndCreateProfile(profileId, pin, {
        name: yourName.trim(),
        pin_hash: pinHash,
        role: 'coach',
        emoji: ['🏃','🏅','⚡','🔥','💪','🌟','🎯','🏆'][Math.floor(Math.random() * 8)],
      });

      // 3. Create the team (we're authenticated now)
      const team = await createTeam(teamName.trim(), profile.id);

      // 4. Update the store directly
      useAuthStore.setState({
        currentProfile: { ...profile, team_id: team.id },
        team,
        session,
      });

      // Persist to localStorage
      localStorage.setItem('xcr_profile_id', profile.id);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h2 style={styles.heading}>Create your team</h2>
      <p style={styles.subtext}>
        You will be the coach. Team members can be added later.
      </p>

      <label style={styles.label}>Team name</label>
      <input
        style={styles.input}
        type="text"
        value={teamName}
        onChange={(e) => setTeamName(e.target.value)}
        placeholder="e.g. Westlake XC"
        autoFocus
      />

      <label style={styles.label}>Your name</label>
      <input
        style={styles.input}
        type="text"
        value={yourName}
        onChange={(e) => setYourName(e.target.value)}
        placeholder="e.g. Coach Martinez"
      />

      <label style={styles.label}>Create a 4-digit PIN</label>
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
        onChange={(e) =>
          setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4))
        }
        placeholder="----"
      />

      {error && <p style={styles.error}>{error}</p>}

      <button type="submit" style={styles.button} disabled={submitting}>
        {submitting ? 'Creating...' : 'Create Team'}
      </button>
    </form>
  );
}

const styles = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: 380,
    gap: 4,
  },
  heading: {
    margin: 0,
    fontSize: 22,
    fontWeight: 700,
    color: colors.text,
    textAlign: 'center',
  },
  subtext: {
    margin: '4px 0 12px',
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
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
  button: {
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
