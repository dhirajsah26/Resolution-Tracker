import React, { useState, useMemo } from 'react';
import { Resolution, ProgressLog, AppData } from '@/types';
import { ResolutionCard } from './ResolutionCard';
import { LoggingInterface } from './LoggingInterface';
import { CalendarHeatmap } from './CalendarHeatmap';
import { SentimentTimeline } from './SentimentTimeline';
import { ResolutionDetail } from './ResolutionDetail';
import { AIService } from '@/lib/ai';
import { Plus, LayoutDashboard, MessageSquare, PieChart, Target, Search, Filter, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardProps {
    data: AppData;
    onAddResolution: (r: Resolution) => void;
    onAddLog: (l: ProgressLog) => void;
    onUpdateResolution: (id: string, updates: Partial<Resolution>) => void;
    onDeleteResolution: (id: string) => void;
    onUpdateMilestone: (resId: string, mId: string, completed: boolean) => void;
    isProcessing: boolean;
    setIsProcessing: (v: boolean) => void;
    aiService: AIService | null;
    onOpenWizard: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
    data,
    onAddResolution,
    onAddLog,
    onUpdateResolution,
    onDeleteResolution,
    onUpdateMilestone,
    isProcessing,
    setIsProcessing,
    aiService,
    onOpenWizard
}) => {
    const [activeTab, setActiveTab] = useState<'overview' | 'logging' | 'stats'>('overview');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const selectedResolution = useMemo(() =>
        data.resolutions.find(r => r.id === selectedId),
        [data.resolutions, selectedId]);

    const filteredResolutions = useMemo(() => {
        return data.resolutions.filter(r =>
            r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [data.resolutions, searchQuery]);

    const handleSendMessage = async (text: string) => {
        if (!aiService) return;
        setIsProcessing(true);
        try {
            const result = await aiService.parseLog(text, data.resolutions);

            const newLog: ProgressLog = {
                id: crypto.randomUUID(),
                resolutionId: result.resolutionId || 'unclassified',
                timestamp: new Date().toISOString(),
                content: text,
                sentiment: result.sentiment || 'neutral',
                quantifiedValue: result.quantifiedValue,
                aiFeedback: result.feedback
            };

            onAddLog(newLog);

            if (result.resolutionId && result.quantifiedValue !== null) {
                const res = data.resolutions.find(r => r.id === result.resolutionId);
                if (res) {
                    onUpdateResolution(res.id, {
                        currentValue: (res.currentValue || 0) + (result.quantifiedValue || 0)
                    });
                }
            }
        } catch (error) {
            console.error('Logging failed', error);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-black">
            {/* Sidebar */}
            <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col fixed h-screen">
                <div className="p-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200/50 dark:shadow-none">
                            <Target className="w-6 h-6" />
                        </div>
                        <span className="font-extrabold text-xl tracking-tight text-zinc-900 dark:text-white">Resolve</span>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1">
                    <TabButton
                        active={activeTab === 'overview'}
                        onClick={() => setActiveTab('overview')}
                        icon={<LayoutDashboard className="w-5 h-5" />}
                        label="Dashboard"
                    />
                    <TabButton
                        active={activeTab === 'logging'}
                        onClick={() => setActiveTab('logging')}
                        icon={<MessageSquare className="w-5 h-5" />}
                        label="Daily Logs"
                    />
                    <TabButton
                        active={activeTab === 'stats'}
                        onClick={() => setActiveTab('stats')}
                        icon={<PieChart className="w-5 h-5" />}
                        label="Insights"
                    />
                    <div className="pt-8 px-4">
                        <button
                            onClick={() => {
                                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `resolution-tracker-${new Date().toISOString().split('T')[0]}.json`;
                                a.click();
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-all group"
                        >
                            <LogOut className="w-5 h-5 opacity-70 group-hover:scale-110 transition-transform" />
                            Export Data
                        </button>
                    </div>
                </nav>

                <div className="p-4 border-t border-zinc-100 dark:border-zinc-900 mt-auto">
                    <div className="bg-zinc-50 dark:bg-zinc-900 rounded-2xl p-4">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Status</p>
                        <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {data.resolutions.length} Active Goals
                        </p>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-8 lg:p-12 overflow-y-auto">
                <header className="flex justify-between items-center mb-12">
                    <div>
                        <h1 className="text-4xl font-black text-zinc-900 dark:text-white mb-2 tracking-tight">
                            {activeTab === 'overview' && "Your Progress"}
                            {activeTab === 'logging' && "Conversational Log"}
                            {activeTab === 'stats' && "AI Insights"}
                        </h1>
                        <p className="text-zinc-500 dark:text-zinc-400 text-lg">
                            {activeTab === 'overview' && "Visualize your journey to a better you."}
                            {activeTab === 'logging' && "Chat with your assistant to track your wins."}
                            {activeTab === 'stats' && "Discover patterns in your habits and emotions."}
                        </p>
                    </div>

                    <button
                        onClick={onOpenWizard}
                        className="flex items-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-3.5 rounded-2xl font-bold hover:opacity-90 transition-all active:scale-95 shadow-xl shadow-zinc-200 dark:shadow-none"
                    >
                        <Plus className="w-5 h-5" />
                        New Resolution
                    </button>
                </header>

                {activeTab === 'overview' && (
                    <div className="space-y-12">
                        {/* Search and Filters */}
                        <div className="flex gap-4">
                            <div className="relative flex-1 group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Search goals..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                />
                            </div>
                            <button className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-all shadow-sm">
                                <Filter className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                            {filteredResolutions.length > 0 ? (
                                filteredResolutions.map(res => (
                                    <ResolutionCard
                                        key={res.id}
                                        resolution={res}
                                        onClick={() => setSelectedId(res.id)}
                                    />
                                ))
                            ) : (
                                <div className="col-span-full py-20 bg-zinc-100/50 dark:bg-zinc-900/30 rounded-3xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center text-center">
                                    <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-6">
                                        <Target className="w-8 h-8 text-zinc-300" />
                                    </div>
                                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">No resolutions found</h3>
                                    <p className="text-zinc-500 max-w-xs">Start by creating your first resolution for the year.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'logging' && (
                    <div className="max-w-4xl mx-auto">
                        <LoggingInterface
                            logs={data.logs}
                            resolutions={data.resolutions}
                            onSendMessage={handleSendMessage}
                            isProcessing={isProcessing}
                            aiService={aiService}
                        />
                    </div>
                )}

                {activeTab === 'stats' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 flex flex-col min-h-[400px]">
                            <h3 className="text-xl font-bold mb-6">Sentiment Analysis</h3>
                            <div className="flex-1">
                                <SentimentTimeline logs={data.logs} />
                            </div>
                        </div>
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 flex flex-col min-h-[400px]">
                            <h3 className="text-xl font-bold mb-6">Activity Heatmap</h3>
                            <div className="flex-1 flex items-center justify-center">
                                <CalendarHeatmap logs={data.logs} />
                            </div>
                            <p className="text-center text-[10px] text-zinc-400 mt-4 uppercase tracking-widest font-bold">Past 90 days</p>
                        </div>
                    </div>
                )}
            </main>

            {selectedResolution && (
                <ResolutionDetail
                    resolution={selectedResolution}
                    logs={data.logs}
                    onClose={() => setSelectedId(null)}
                    onDelete={onDeleteResolution}
                    onUpdateMilestone={onUpdateMilestone}
                />
            )}
        </div>
    );
};

const TabButton = ({ active, onClick, icon, label }: any) => (
    <button
        onClick={onClick}
        className={cn(
            "w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-sm transition-all group",
            active
                ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400"
                : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100"
        )}
    >
        <span className={cn(
            "transition-transform group-hover:scale-110",
            active ? "scale-110" : "scale-100 opacity-70"
        )}>
            {icon}
        </span>
        {label}
    </button>
);
