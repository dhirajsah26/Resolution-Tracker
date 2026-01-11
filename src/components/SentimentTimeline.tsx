import React from 'react';
import { ProgressLog } from '@/types';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

interface SentimentTimelineProps {
    logs: ProgressLog[];
}

const sentimentScore = {
    'positive': 3,
    'neutral': 2,
    'frustrated': 1,
    'discouraged': 0,
};

export const SentimentTimeline: React.FC<SentimentTimelineProps> = ({ logs }) => {
    const data = logs
        .slice(0, 20)
        .reverse()
        .map(l => ({
            time: new Date(l.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' }),
            score: sentimentScore[l.sentiment] || 2,
            sentiment: l.sentiment
        }));

    if (logs.length === 0) {
        return (
            <div className="h-full flex items-center justify-center text-zinc-400 text-sm">
                No data logged yet.
            </div>
        );
    }

    return (
        <div className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis
                        dataKey="time"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: '#9CA3AF' }}
                    />
                    <YAxis
                        domain={[0, 3]}
                        ticks={[0, 1, 2, 3]}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: '#9CA3AF' }}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#fff',
                            borderRadius: '12px',
                            border: '1px solid #E5E7EB',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                        }}
                    />
                    <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#4F46E5"
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#4F46E5', strokeWidth: 0 }}
                        activeDot={{ r: 6, fill: '#4F46E5', strokeWidth: 2, stroke: '#fff' }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};
