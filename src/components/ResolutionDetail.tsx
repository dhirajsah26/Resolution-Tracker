import React from 'react';
import { Resolution, ProgressLog } from '@/types';
import {
    X,
    Target,
    Calendar,
    CheckCircle2,
    Circle,
    ChevronRight,
    Trash2,
    Clock,
    History
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';

interface ResolutionDetailProps {
    resolution: Resolution;
    logs: ProgressLog[];
    onClose: () => void;
    onDelete: (id: string) => void;
    onUpdateMilestone: (resId: string, milestoneId: string, completed: boolean) => void;
}

export const ResolutionDetail: React.FC<ResolutionDetailProps> = ({
    resolution,
    logs,
    onClose,
    onDelete,
    onUpdateMilestone
}) => {
    const resolutionLogs = logs.filter(l => l.resolutionId === resolution.id);

    const progress = resolution.targetValue && resolution.currentValue
        ? (resolution.currentValue / resolution.targetValue) * 100
        : 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <div
                className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-8 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-start">
                    <div className="flex gap-4">
                        <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                            <Target className="w-8 h-8" />
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h2 className="text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                                    {resolution.title}
                                </h2>
                                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                                    {resolution.category}
                                </span>
                            </div>
                            <p className="text-zinc-500 dark:text-zinc-400 text-sm">Created on {formatDate(resolution.createdAt)}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 space-y-10">
                    {/* Description */}
                    <section>
                        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Goal Vision</h3>
                        <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed font-medium bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                            "{resolution.description}"
                        </p>
                    </section>

                    {/* Stats & Progress */}
                    <section className="grid grid-cols-2 gap-4">
                        <div className="bg-zinc-50 dark:bg-zinc-800/50 p-6 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Current Progress</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-black text-zinc-900 dark:text-white">{Math.round(progress)}%</span>
                                <span className="text-zinc-400 text-xs font-medium">complete</span>
                            </div>
                            <div className="mt-4 w-full bg-zinc-200 dark:bg-zinc-700 h-1.5 rounded-full overflow-hidden">
                                <div
                                    className="bg-indigo-600 h-full transition-all duration-500 ease-out"
                                    style={{ width: `${Math.min(100, progress)}%` }}
                                />
                            </div>
                        </div>
                        <div className="bg-zinc-50 dark:bg-zinc-800/50 p-6 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Target Date</p>
                            <div className="flex items-center gap-2 text-zinc-900 dark:text-white">
                                <Calendar className="w-5 h-5 text-indigo-500" />
                                <span className="text-lg font-bold">{formatDate(resolution.targetDate)}</span>
                            </div>
                            <p className="mt-2 text-[10px] text-zinc-400 font-medium">{(resolution.targetValue || 0) + ' ' + (resolution.unit || '')} remaining</p>
                        </div>
                    </section>

                    {/* Milestones */}
                    <section>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Milestones</h3>
                            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full">
                                {resolution.milestones.filter(m => m.completed).length} / {resolution.milestones.length}
                            </span>
                        </div>
                        <div className="space-y-2">
                            {resolution.milestones.map((milestone) => (
                                <button
                                    key={milestone.id}
                                    onClick={() => onUpdateMilestone(resolution.id, milestone.id, !milestone.completed)}
                                    className={cn(
                                        "w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                                        milestone.completed
                                            ? "bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                                            : "bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        {milestone.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                                        <span className="font-bold text-sm">{milestone.title}</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 opacity-50" />
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Log History */}
                    <section>
                        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <History className="w-3.5 h-3.5" />
                            Recent Updates
                        </h3>
                        <div className="space-y-4">
                            {resolutionLogs.length > 0 ? (
                                resolutionLogs.slice(0, 5).map((log) => (
                                    <div key={log.id} className="flex gap-4">
                                        <div className="w-1 border-l-2 border-zinc-100 dark:border-zinc-800 ml-2" />
                                        <div className="flex-1 pb-4">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[10px] font-bold text-zinc-400">{formatDate(log.timestamp)}</span>
                                                <span className={cn(
                                                    "text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md",
                                                    log.sentiment === 'positive' ? "bg-emerald-100 text-emerald-600" :
                                                        log.sentiment === 'frustrated' ? "bg-red-100 text-red-600" :
                                                            "bg-zinc-100 text-zinc-400"
                                                )}>
                                                    {log.sentiment}
                                                </span>
                                            </div>
                                            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">{log.content}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-6 bg-zinc-50 dark:bg-zinc-800/30 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
                                    <Clock className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                                    <p className="text-xs text-zinc-400 font-medium">No log entries for this goal yet.</p>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Footer */}
                <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-100 dark:border-zinc-800 flex justify-between gap-4">
                    <button
                        onClick={() => {
                            if (confirm('Are you sure you want to delete this resolution? This cannot be undone.')) {
                                onDelete(resolution.id);
                                onClose();
                            }
                        }}
                        className="flex items-center gap-2 text-red-500 hover:text-red-600 font-bold text-sm px-4 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                        Archive Resolution
                    </button>
                    <button
                        onClick={onClose}
                        className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-8 py-3 rounded-2xl font-bold hover:opacity-90 transition-all active:scale-95"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};
