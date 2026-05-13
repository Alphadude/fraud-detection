import { useEffect, useCallback } from 'react';
import useFraudStore from '../context/fraudStore';

export const useFraudData = () => {
    const { 
        fetchStats, 
        fetchHeatmapData, 
        autoRefresh, 
        refreshInterval 
    } = useFraudStore();

    const loadData = useCallback(() => {
        fetchStats();
        fetchHeatmapData();
    }, [fetchStats, fetchHeatmapData]);

    useEffect(() => {
        loadData();
        
        let interval;
        if (autoRefresh) {
            interval = setInterval(loadData, refreshInterval);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [loadData, autoRefresh, refreshInterval]);

    return { refresh: loadData };
};
