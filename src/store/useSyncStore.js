import { create } from 'zustand';

export const useSyncStore = create((set) => ({
    isConnected: false,
    isSyncing: false,
    lastSyncedAt: null,
    user: null, // { email: '', id: '' }
    error: null,

    // Actions
    setConnected: (status) => set({ isConnected: status }),
    setSyncing: (status) => set({ isSyncing: status }),
    setLastSyncedAt: (date) => set({ lastSyncedAt: date }),
    setUser: (user) => set({ user }),
    setError: (error) => set({ error }),

    // Mock Login Action (For Phase 5 Demo)
    login: async (email) => {
        set({ isSyncing: true, error: null });
        // Simulate network request
        await new Promise(resolve => setTimeout(resolve, 1500));

        set({
            isConnected: true,
            isSyncing: false,
            user: { email, id: 'mock-user-123' },
            lastSyncedAt: new Date().toISOString()
        });
    },

    logout: () => {
        set({
            isConnected: false,
            user: null,
            lastSyncedAt: null
        });
    }
}));
