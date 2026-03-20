import { create } from 'zustand';
import * as authApi from '../api/auth.js';
import * as teamsApi from '../api/teams.js';
import * as profilesApi from '../api/profiles.js';

const useAuthStore = create((set, get) => ({
  // State
  currentProfile: null,
  team: null,
  teamMembers: [],
  session: null,
  loading: false,

  // Derived helpers
  isCoach: () => {
    const { currentProfile } = get();
    return currentProfile?.role === 'coach';
  },

  canEdit: (profileId) => {
    const { currentProfile } = get();
    if (!currentProfile) return false;
    // Coach can edit anyone; members can only edit themselves
    return currentProfile.role === 'coach' || currentProfile.id === profileId;
  },

  // Actions
  login: async (profileId, pin) => {
    set({ loading: true });
    try {
      const { session, profile } = await authApi.login(profileId, pin);
      set({ session, currentProfile: profile });

      // Auto-load team if the profile belongs to one
      if (profile.team_id) {
        await get().loadTeam(profile.team_id);
      }
    } finally {
      set({ loading: false });
    }
  },

  logout: async () => {
    await authApi.logout();
    set({
      currentProfile: null,
      team: null,
      teamMembers: [],
      session: null,
    });
  },

  loadTeam: async (teamId) => {
    const [team, members] = await Promise.all([
      teamsApi.getTeam(teamId),
      teamsApi.getMembers(teamId),
    ]);
    set({ team, teamMembers: members });
  },

  refreshProfile: async () => {
    const { currentProfile } = get();
    if (!currentProfile) return;
    const profile = await profilesApi.getProfile(currentProfile.id);
    set({ currentProfile: profile });
  },

  setSession: (session) => set({ session }),
}));

export default useAuthStore;
