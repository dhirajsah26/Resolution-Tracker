import React from 'react';
import { ProgressLog } from '@/types';
import { cn } from '@/lib/utils';

interface CalendarHeatmapProps {
    logs: ProgressLog[];
}

export const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({ logs }) => {
    const days = Array.from({ length: 91 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (90 - i));
        return d;
    });

    const getLogCount = (date: Date) => {
        return logs.filter(l => {
            const logDate = new Date(l.timestamp);
            return logDate.toDateString() === date.toDateString();
        }).length;
    };

    const getIntensity = (count: number) => {
        if (count === 0) return 'bg-zinc-100 dark:bg-zinc-800';
        if (count === 1) return 'bg-indigo-200 dark:bg-indigo-900/40';
        if (count === 2) return 'bg-indigo-400 dark:bg-indigo-700/60';
        return 'bg-indigo-600 dark:bg-indigo-500';
    };

    return (
        <div className="flex flex-wrap gap-1.5 justify-center">
            {days.map((date, i) => {
                const count = getLogCount(date);
                return (
                    <div
                        key={i}
                        className={cn(
                            "w-3 h-3 rounded-[3px] transition-all hover:scale-150 cursor-pointer relative group",
                            getIntensity(count)
                        )}
                    >
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-zinc-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-10 pointer-events-none">
                            {date.toLocaleDateString()}: {count} logs
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
