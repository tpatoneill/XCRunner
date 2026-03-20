import { create } from 'zustand';
import * as teamsApi from '../api/teams.js';
import * as calendarApi from '../api/calendar.js';
import * as workoutsApi from '../api/workouts.js';
import { computeMileStats } from '../utils/tiers.js';

const useTeamStore = create((set, get) => ({
  // State
  members: [],
  loading: false,

  // Actions
  loadMembers: async (teamId) => {
    set({ loading: true });
    try {
      const members = await teamsApi.getMembers(teamId);
      set({ members });
    } finally {
      set({ loading: false });
    }
  },

  addMember: async (teamId, profileId) => {
    const member = await teamsApi.addMember(teamId, profileId);
    set((state) => ({
      members: [...state.members, member],
    }));
    return member;
  },

  removeMember: async (profileId) => {
    await teamsApi.removeMember(profileId);
    set((state) => ({
      members: state.members.filter((m) => m.id !== profileId),
    }));
  },

  transferCoach: async (teamId, currentCoachId, newCoachId) => {
    await teamsApi.transferCoach(teamId, currentCoachId, newCoachId);
    // Refresh to reflect role changes
    await get().loadMembers(teamId);
  },

  /**
   * Compute mileage stats (total, weekly, avg, tier) for a single member.
   */
  getMemberStats: async (profileId) => {
    const [allAssignments, workoutsMap] = await Promise.all([
      calendarApi.getAllAssignments(profileId),
      workoutsApi.getWorkoutsMap(),
    ]);

    const completed = allAssignments.filter((a) => a.completed);
    return computeMileStats(completed, workoutsMap);
  },
}));

export default useTeamStore;
