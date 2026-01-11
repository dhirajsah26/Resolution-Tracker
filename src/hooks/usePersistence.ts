import { useState, useEffect } from 'react';
import { AppData, Resolution, ProgressLog } from '@/types';

const STORAGE_KEY = 'resolution_tracker_data';

const initialData: AppData = {
    resolutions: [],
    logs: [],
};

export function usePersistence() {
    const [data, setData] = useState<AppData>(initialData);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                setData(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to parse saved data', e);
            }
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        if (!isLoading) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
    }, [data, isLoading]);

    const addResolution = (resolution: Resolution) => {
        setData(prev => ({
            ...prev,
            resolutions: [...prev.resolutions, resolution],
        }));
    };

    const updateResolution = (id: string, updates: Partial<Resolution>) => {
        setData(prev => ({
            ...prev,
            resolutions: prev.resolutions.map(r => r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r),
        }));
    };

    const deleteResolution = (id: string) => {
        setData(prev => ({
            ...prev,
            resolutions: prev.resolutions.filter(r => r.id !== id),
            logs: prev.logs.filter(l => l.resolutionId !== id),
        }));
    };

    const addLog = (log: ProgressLog) => {
        setData(prev => ({
            ...prev,
            logs: [log, ...prev.logs],
        }));
    };

    const updateMilestone = (resId: string, milestoneId: string, completed: boolean) => {
        setData(prev => ({
            ...prev,
            resolutions: prev.resolutions.map(r =>
                r.id === resId
                    ? {
                        ...r,
                        milestones: r.milestones.map(m => m.id === milestoneId ? { ...m, completed } : m),
                        updatedAt: new Date().toISOString()
                    }
                    : r
            ),
        }));
    };

    const updateApiKey = (key: string) => {
        setData(prev => ({ ...prev, apiKey: key }));
    };

    const resetData = () => {
        setData(initialData);
    };

    return {
        data,
        isLoading,
        addResolution,
        updateResolution,
        deleteResolution,
        updateMilestone,
        addLog,
        updateApiKey,
        resetData,
    };
}
