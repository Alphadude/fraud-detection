import { create } from 'zustand';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const useFraudStore = create((set, get) => ({
    // State
    stats: null,
    heatmapData: null,
    flaggedTransactions: [],
    selectedUser: null,
    loading: false,
    error: null,
    autoRefresh: true,
    refreshInterval: 5000,

    // Setters
    setStats: (stats) => set({ stats }),
    setHeatmapData: (data) => set({ heatmapData: data }),
    setFlaggedTransactions: (tx) => set({ flaggedTransactions: tx }),
    setSelectedUser: (userId) => set({ selectedUser: userId }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    setAutoRefresh: (autoRefresh) => set({ autoRefresh }),

    // Actions
    fetchStats: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/fraud-stats`);
            set({ stats: response.data });
        } catch (error) {
            set({ error: 'Failed to fetch stats' });
        }
    },

    fetchHeatmapData: async (limit = 1000) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/fraud-heatmap?limit=${limit}`);
            set({ heatmapData: response.data });
        } catch (error) {
            set({ error: 'Failed to fetch heatmap data' });
        }
    },

    fetchFlaggedByUser: async (userId, page = 1, limit = 50) => {
        set({ loading: true, error: null });
        try {
            const response = await axios.get(`${API_BASE_URL}/fraud-check?userId=${userId}&page=${page}&limit=${limit}`);
            set({ 
                flaggedTransactions: response.data.transactions,
                selectedUser: userId,
                loading: false 
            });
        } catch (error) {
            set({ 
                error: 'Failed to fetch user transactions',
                loading: false 
            });
        }
    },

    resolveFraud: async (txId, status, reviewer, notes) => {
        try {
            await axios.put(`${API_BASE_URL}/fraud/${txId}/resolve`, {
                status,
                reviewedBy: reviewer,
                notes
            });
            // Refresh stats and user data if needed
            get().fetchStats();
            if (get().selectedUser) {
                get().fetchFlaggedByUser(get().selectedUser);
            }
            return true;
        } catch (error) {
            set({ error: 'Failed to resolve transaction' });
            return false;
        }
    },

    clearError: () => set({ error: null })
}));

export default useFraudStore;
