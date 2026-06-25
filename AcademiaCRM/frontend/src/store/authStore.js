import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Auth store — manages JWT token, user info, and auth state.
 * Persisted to localStorage so refresh stays logged in.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,

      /** Login — called after successful API response */
      login: (token, user) => {
        set({ token, user, isAuthenticated: true });
      },

      /** Logout — clears all auth state */
      logout: () => {
        set({ token: null, user: null, isAuthenticated: false });
      },

      /** Update user profile */
      updateProfile: (updates) => {
        set((state) => ({ user: { ...state.user, ...updates } }));
      },
    }),
    {
      name: 'academia-crm-auth',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
