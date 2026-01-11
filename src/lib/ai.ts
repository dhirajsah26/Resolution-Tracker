import { ProgressLog, Resolution } from '@/types';

export class AIService {
    private apiKey: string;

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async analyzeGoal(title: string, description: string) {
        const response = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'analyzeGoal',
                apiKey: this.apiKey,
                payload: { title, description },
            }),
        });
        return response.json();
    }

    async parseLog(text: string, resolutions: Resolution[]) {
        const response = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'parseLog',
                apiKey: this.apiKey,
                payload: { text, resolutions },
            }),
        });
        return response.json();
    }

    async getFeedback(logs: ProgressLog[], resolution: Resolution) {
        const response = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'getFeedback',
                apiKey: this.apiKey,
                payload: { logs, resolution },
            }),
        });
        return response.json();
    }

    async refineGoal(type: 'title' | 'description', value: string, context?: string) {
        const response = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'refineGoal',
                apiKey: this.apiKey,
                payload: { type, value, context },
            }),
        });
        return response.json();
    }

    async refineLog(text: string) {
        const response = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'refineLog',
                apiKey: this.apiKey,
                payload: { text },
            }),
        });
        return response.json();
    }
}
