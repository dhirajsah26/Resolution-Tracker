export type ResolutionCategory =
    | 'health'
    | 'career'
    | 'relationships'
    | 'financial'
    | 'personal growth'
    | 'fitness'
    | 'education'
    | 'other';

export type ResolutionStatus = 'on track' | 'needs attention' | 'at risk' | 'completed';

export interface Milestone {
    id: string;
    title: string;
    targetDate: string;
    completed: boolean;
}

export interface Resolution {
    id: string;
    title: string;
    description: string;
    category: ResolutionCategory;
    startDate: string;
    targetDate: string;
    milestones: Milestone[];
    targetValue?: number;
    currentValue?: number;
    unit?: string;
    priority: number; // 1-5
    status: ResolutionStatus;
    createdAt: string;
    updatedAt: string;
}

export interface ProgressLog {
    id: string;
    resolutionId: string;
    timestamp: string;
    content: string;
    sentiment: 'positive' | 'neutral' | 'frustrated' | 'discouraged';
    quantifiedValue?: number;
    detectedMetrics?: Record<string, any>;
    aiFeedback?: string;
}

export interface AppData {
    resolutions: Resolution[];
    logs: ProgressLog[];
    apiKey?: string;
}
