import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import * as Haptics from 'expo-haptics';
import useAuthStore from '../../../shared/store/useAuthStore';
import * as authApi from '../../../shared/api/auth';
import * as teamsApi from '../../../shared/api/teams';
import * as profilesApi from '../../../shared/api/profiles';
import { hashPin } from '../../../shared/utils/pins';
import ProfileGrid from '../components/auth/ProfileGrid';
import PinPad from '../components/auth/PinPad';
import CreateTeamForm from '../components/auth/CreateTeamForm';
import { colors, spacing, radius, typography } from '../theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const PIN_PANEL_HEIGHT = SCREEN_HEIGHT * 0.6;

const SESSION_KEY = 'xcrunner_session';
const PROFILE_KEY = 'xcrunner_profile_id';

/**
 * LoginScreen — Three states:
 * 1. Loading (checking stored session)
 * 2. Create team (no team exists yet)
 * 3. Pick profile -> Enter PIN
 */
export default function LoginScreen() {
  const login = useAuthStore((s) => s.login);
  const setSession = useAuthStore((s) => s.setSession);

  const [state, setState] = useState('loading'); // 'loading' | 'create' | 'pick'
  const [members, setMembers] = useState([]);
  const [teamId, setTeamId] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  // PIN panel slide animation
  const slideAnim = useRef(new Animated.Value(PIN_PANEL_HEIGHT)).current;
  const pinPanelOpen = useRef(false);

  // -- Session persistence: check on mount --
  useEffect(() => {
    checkStoredSession();
  }, []);

  const checkStoredSession = async () => {
    try {
      const [storedProfileId, storedToken] = await Promise.all([
        SecureStore.getItemAsync(PROFILE_KEY),
        SecureStore.getItemAsync(SESSION_KEY),
      ]);

      if (storedProfileId && storedToken) {
        // Validate session is still alive
        const session = await authApi.getSession();
        if (session) {
          // Session is valid — auto-login
          const profile = await profilesApi.getProfile(storedProfileId);
          if (profile) {
            setSession(session);
            useAuthStore.setState({ currentProfile: profile });
            if (profile.team_id) {
              await useAuthStore.getState().loadTeam(profile.team_id);
            }
            return; // navigated away by App.jsx
          }
        }
      }
    } catch {
      // Session invalid or missing — continue to login
    }

    // No valid session; determine which state to show
    await loadInitialState();
  };

  const loadInitialState = async () => {
    try {
      // Try to detect if any team exists by checking for stored team
      // In a real app you'd have an endpoint; here we check for a known team or go to create.
      const storedTeamId = await SecureStore.getItemAsync('xcrunner_team_id');
      if (storedTeamId) {
        const teamMembers = await teamsApi.getMembers(storedTeamId);
        setTeamId(storedTeamId);
        setMembers(teamMembers);
        setState('pick');
      } else {
        setState('create');
      }
    } catch {
      setState('create');
    }
  };

  // -- PIN panel animation --
  const openPinPanel = useCallback(() => {
    pinPanelOpen.current = true;
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  }, [slideAnim]);

  const closePinPanel = useCallback(() => {
    pinPanelOpen.current = false;
    Animated.timing(slideAnim, {
      toValue: PIN_PANEL_HEIGHT,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setSelectedProfile(null);
    });
  }, [slideAnim]);

  // -- Handlers --
  const handleSelectProfile = useCallback(
    (profile) => {
      setSelectedProfile(profile);
      openPinPanel();
    },
    [openPinPanel],
  );

  const handlePinSubmit = useCallback(
    async (pin) => {
      if (!selectedProfile) return;
      setLoginLoading(true);
      try {
        await login(selectedProfile.id, pin);

        // Success haptic
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        // Persist session
        const session = await authApi.getSession();
        if (session) {
          await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
          await SecureStore.setItemAsync(PROFILE_KEY, selectedProfile.id);
        }
        // Navigation happens automatically via App.jsx auth check
      } catch (err) {
        setLoginLoading(false);
        throw err; // PinPad catches this to trigger shake
      }
    },
    [selectedProfile, login],
  );

  const handleCreateTeam = useCallback(
    async ({ teamName, coachName, pin }) => {
      setFormLoading(true);
      try {
        // 1. Hash the PIN
        const pinHash = hashPin(pin);

        // 2. Create the coach profile via Supabase
        const { supabase } = require('../../../shared/api/supabase');
        const { data: profile, error: profileErr } = await supabase
          .from('profiles')
          .insert({
            name: coachName,
            pin_hash: pinHash,
            role: 'coach',
            emoji: '\uD83C\uDFC3',
          })
          .select()
          .single();

        if (profileErr) throw profileErr;

        // 3. Register auth account
        await authApi.register(profile.id, pin);

        // 4. Create team with coach
        const team = await teamsApi.createTeam(teamName, profile.id);

        // 5. Store team id for future launches
        await SecureStore.setItemAsync('xcrunner_team_id', team.id);

        // 6. Log in
        await login(profile.id, pin);

        // 7. Persist session
        const session = await authApi.getSession();
        if (session) {
          await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
          await SecureStore.setItemAsync(PROFILE_KEY, profile.id);
        }

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (err) {
        setFormLoading(false);
        throw err;
      }
    },
    [login],
  );

  // -- Render states --
  if (state === 'loading') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  if (state === 'create') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.logo}>XCRunner</Text>
        </View>
        <CreateTeamForm onCreateTeam={handleCreateTeam} loading={formLoading} />
      </SafeAreaView>
    );
  }

  // state === 'pick'
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.logo}>XCRunner</Text>
        <Text style={styles.headerSub}>Who's checking in?</Text>
      </View>

      <ProfileGrid members={members} onSelectProfile={handleSelectProfile} />

      {/* PIN entry panel — slides up from bottom */}
      {selectedProfile && (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {/* Backdrop */}
          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={closePinPanel}
          />

          {/* Sliding panel */}
          <Animated.View
            style={[
              styles.pinPanel,
              { transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.panelHandle} />
            <TouchableOpacity
              style={styles.panelClose}
              onPress={closePinPanel}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text style={styles.panelCloseText}>Cancel</Text>
            </TouchableOpacity>

            <PinPad
              profile={selectedProfile}
              onSubmit={handlePinSubmit}
              loading={loginLoading}
            />
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  logo: {
    ...typography.h1,
    color: colors.accent,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  headerSub: {
    ...typography.body,
    color: colors.textMuted,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  pinPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: PIN_PANEL_HEIGHT,
    backgroundColor: colors.pageBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: spacing.sm,
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 16,
  },
  panelHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.xs,
  },
  panelClose: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.xl,
    zIndex: 1,
  },
  panelCloseText: {
    ...typography.body,
    color: colors.accent,
    fontWeight: '500',
  },
});
