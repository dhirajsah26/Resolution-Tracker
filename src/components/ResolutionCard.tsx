import React from 'react';
import { Resolution } from '@/types';
import { Target, Calendar, BarChart2, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResolutionCardProps {
    resolution: Resolution;
    onClick?: () => void;
}

export const ResolutionCard: React.FC<ResolutionCardProps> = ({ resolution, onClick }) => {
    const progress = resolution.targetValue && resolution.currentValue
        ? (resolution.currentValue / resolution.targetValue) * 100
        : 0;

    const statusColors = {
        'on track': 'bg-green-500',
        'needs attention': 'bg-yellow-500',
        'at risk': 'bg-red-500',
        'completed': 'bg-blue-500',
    };

    return (
        <div
            onClick={onClick}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
            <div className="flex justify-between items-start mb-4">
                <div className={cn("p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/30 group-hover:text-indigo-600 transition-colors")}>
                    <Target className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2">
                    <span className={cn("text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full text-white", statusColors[resolution.status])}>
                        {resolution.status}
                    </span>
                    <button className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors">
                        <MoreVertical className="w-4 h-4 text-zinc-400" />
                    </button>
                </div>
            </div>

            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2 leading-tight">
                {resolution.title}
            </h3>

            <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-6">
                {resolution.description}
            </p>

            <div className="space-y-4">
                <div className="flex justify-between items-end text-sm">
                    <span className="text-zinc-400 font-medium">Progress</span>
                    <span className="text-zinc-900 dark:text-white font-bold">
                        {Math.round(progress)}%
                    </span>
                </div>

                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div
                        className={cn("h-full transition-all duration-500 ease-out", statusColors[resolution.status])}
                        style={{ width: `${Math.min(100, progress)}%` }}
                    />
                </div>

                <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Target: {new Date(resolution.targetDate).toLocaleDateString()}</span>
                    </div>
                    {resolution.unit && (
                        <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
                            <BarChart2 className="w-3.5 h-3.5" />
                            <span>{resolution.currentValue} / {resolution.targetValue} {resolution.unit}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
