import { create } from 'zustand';
import * as chatApi from '../api/chat.js';
import { subscribeToPosts, subscribeToPollVotes } from '../api/realtime.js';
import { supabase } from '../api/supabase.js';

const useChatStore = create((set, get) => ({
  // State
  posts: [],
  loading: false,
  _unsubPosts: null,
  _unsubVotes: null,

  // Actions
  loadPosts: async (teamId) => {
    set({ loading: true });
    try {
      const posts = await chatApi.getPosts(teamId);
      set({ posts });
    } finally {
      set({ loading: false });
    }
  },

  sendPost: async (teamId, profileId, content) => {
    const post = await chatApi.createPost(teamId, profileId, 'text', content);
    set((state) => ({ posts: [post, ...state.posts] }));
    return post;
  },

  sendPhoto: async (teamId, profileId, caption, file, fileName) => {
    // Upload the photo first
    const path = `chat/${teamId}/${Date.now()}_${fileName}`;
    const { error: uploadErr } = await supabase.storage
      .from('photos')
      .upload(path, file, { upsert: false });

    if (uploadErr) throw uploadErr;

    const { data: urlData } = supabase.storage
      .from('photos')
      .getPublicUrl(path);

    const post = await chatApi.createPost(
      teamId,
      profileId,
      'photo',
      caption,
      urlData.publicUrl
    );
    set((state) => ({ posts: [post, ...state.posts] }));
    return post;
  },

  createPoll: async (teamId, profileId, question, options) => {
    const post = await chatApi.createPoll(teamId, profileId, question, options);
    set((state) => ({ posts: [post, ...state.posts] }));
    return post;
  },

  vote: async (pollOptionId, profileId) => {
    return chatApi.vote(pollOptionId, profileId);
  },

  /**
   * Subscribe to realtime updates for posts and poll votes.
   * Call on mount; returns an unsubscribe function.
   */
  subscribeToChat: (teamId) => {
    // Clean up any existing subscriptions
    const { _unsubPosts, _unsubVotes } = get();
    if (_unsubPosts) _unsubPosts();
    if (_unsubVotes) _unsubVotes();

    const unsubPosts = subscribeToPosts(teamId, () => {
      // Reload all posts on any change for simplicity
      get().loadPosts(teamId);
    });

    const unsubVotes = subscribeToPollVotes(() => {
      get().loadPosts(teamId);
    });

    set({ _unsubPosts: unsubPosts, _unsubVotes: unsubVotes });

    // Return combined unsubscribe
    return () => {
      unsubPosts();
      unsubVotes();
      set({ _unsubPosts: null, _unsubVotes: null });
    };
  },
}));

export default useChatStore;
