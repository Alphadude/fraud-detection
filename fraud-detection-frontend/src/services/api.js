import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json'
    }
});

export const fraudAPI = {
    getStats: () => api.get('/fraud-stats'),
    getHeatmapData: (limit = 1000) => api.get(`/fraud-heatmap?limit=${limit}`),
    getFlaggedByUser: (userId, page = 1, limit = 50) => 
        api.get(`/fraud-check?userId=${userId}&page=${page}&limit=${limit}`),
    getFraudDetails: (txId) => api.get(`/fraud-check/details/${txId}`),
    resolveFraud: (txId, data) => api.put(`/fraud/${txId}/resolve`, data),
    checkTransaction: (transaction) => api.post('/transactions/check', { transaction }),
    checkBatch: (transactions) => api.post('/transactions/batch', { transactions })
};

export default api;
