import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { colors } from '../theme.js';
import useAuthStore from '../../../shared/store/useAuthStore.js';
import { getSession } from '../../../shared/api/auth.js';
import { supabase } from '../../../shared/api/supabase.js';
import CreateTeamForm from '../components/auth/CreateTeamForm.jsx';
import ProfilePicker from '../components/auth/ProfilePicker.jsx';
import PinKeypad from '../components/auth/PinKeypad.jsx';

export default function LoginPage() {
  const navigate = useNavigate();
  const { currentProfile, login, loadTeam, teamMembers } = useAuthStore();

  // 'loading' | 'create' | 'pick' | 'pin'
  const [view, setView] = useState('loading');
  const [members, setMembers] = useState([]);
  const [selectedProfile, setSelectedProfile] = useState(null);

  // -----------------------------------------------------------
  // On mount: try to restore session from localStorage
  // -----------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        // Check localStorage for a saved profile id
        const savedId = localStorage.getItem('xcr_profile_id');
        if (savedId) {
          const session = await getSession();
          if (session) {
            // Session still valid — rehydrate the store
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', savedId)
              .single();

            if (profile && !cancelled) {
              useAuthStore.setState({ currentProfile: profile, session });
              if (profile.team_id) {
                await loadTeam(profile.team_id);
              }
              navigate('/calendar', { replace: true });
              return;
            }
          }
          // Invalid — clear
          localStorage.removeItem('xcr_profile_id');
        }

        if (cancelled) return;

        // No saved session — figure out whether any team exists
        // Use anon access; RLS may return empty if no team membership,
        // so we treat empty result as "no team yet"
        const { data: teams, error: teamsErr } = await supabase
          .from('teams')
          .select('id')
          .limit(1);

        if (cancelled) return;

        if (teamsErr || !teams || teams.length === 0) {
          setView('create');
        } else {
          // Load members for the first (only) team
          const teamId = teams[0].id;
          const { data: membersList } = await supabase
            .from('profiles')
            .select('*')
            .eq('team_id', teamId)
            .order('name');
          if (!cancelled) {
            setMembers(membersList || []);
            // If no members visible (RLS), show create
            if (!membersList || membersList.length === 0) {
              setView('create');
            } else {
              setView('pick');
            }
          }
        }
      } catch (err) {
        console.error('Session restore failed', err);
        if (!cancelled) setView('create');
      }
    })();

    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // If the store gains a currentProfile (e.g. after create team), redirect
  useEffect(() => {
    if (currentProfile && view !== 'loading') {
      navigate('/calendar', { replace: true });
    }
  }, [currentProfile, view, navigate]);

  // After team creation, members list may update through the store
  useEffect(() => {
    if (teamMembers.length > 0) {
      setMembers(teamMembers);
    }
  }, [teamMembers]);

  // -----------------------------------------------------------
  // Handlers
  // -----------------------------------------------------------
  const handleProfileSelect = useCallback((profile) => {
    setSelectedProfile(profile);
    setView('pin');
  }, []);

  const handlePinSuccess = useCallback(
    async (pin) => {
      await login(selectedProfile.id, pin);
      localStorage.setItem('xcr_profile_id', selectedProfile.id);
      // navigate happens via the useEffect above
    },
    [selectedProfile, login],
  );

  const handlePinBack = useCallback(() => {
    setSelectedProfile(null);
    setView('pick');
  }, []);

  // -----------------------------------------------------------
  // Render
  // -----------------------------------------------------------
  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo / app name */}
        <div style={styles.logoRow}>
          <span style={styles.logoIcon}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="13" stroke={colors.accent} strokeWidth="2" />
              <path d="M9 18L14 8L19 18" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="10.5" y1="15" x2="17.5" y2="15" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span style={styles.logoText}>XCRunner</span>
        </div>

        {view === 'loading' && (
          <p style={styles.loadingText}>Loading...</p>
        )}

        {view === 'create' && <CreateTeamForm />}

        {view === 'pick' && (
          <ProfilePicker members={members} onSelect={handleProfileSelect} />
        )}

        {view === 'pin' && (
          <PinKeypad
            profile={selectedProfile}
            onSuccess={handlePinSuccess}
            onBack={handlePinBack}
          />
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: colors.pageBg,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    background: colors.surface,
    borderRadius: 20,
    border: `1px solid ${colors.border}`,
    padding: '40px 32px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    maxWidth: 500,
    boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 28,
  },
  logoIcon: {
    display: 'flex',
  },
  logoText: {
    fontSize: 22,
    fontWeight: 800,
    color: colors.text,
    letterSpacing: -0.5,
  },
  loadingText: {
    fontSize: 15,
    color: colors.textMuted,
  },
};
