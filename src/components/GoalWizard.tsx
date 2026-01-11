import React, { useState } from 'react';
import { Resolution, ResolutionCategory } from '@/types';
import { Sparkles, Target, CheckCircle2, ChevronRight } from 'lucide-react';
import { AIService } from '@/lib/ai';
import { cn } from '@/lib/utils';

interface GoalWizardProps {
    onComplete: (resolution: Resolution) => void;
    aiService: AIService | null;
}

const CATEGORIES: ResolutionCategory[] = [
    'health', 'career', 'relationships', 'financial', 'personal growth', 'fitness', 'education', 'other'
];

export const GoalWizard: React.FC<GoalWizardProps> = ({ onComplete, aiService }) => {
    const [step, setStep] = useState(1);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [goal, setGoal] = useState({
        title: '',
        description: '',
        category: 'other' as ResolutionCategory,
        targetValue: 0,
        unit: '',
        targetDate: new Date(new Date().getFullYear(), 11, 31).toISOString().split('T')[0],
    });

    const [analysis, setAnalysis] = useState<any>(null);
    const [isRefining, setIsRefining] = useState<{ title: boolean; description: boolean }>({
        title: false,
        description: false,
    });
    const [explanation, setExplanation] = useState<{ title: string; description: string }>({
        title: '',
        description: '',
    });

    const handleRefine = async (type: 'title' | 'description') => {
        if (!aiService || !goal[type]) return;
        setIsRefining(prev => ({ ...prev, [type]: true }));
        try {
            const context = type === 'description' ? goal.title : undefined;
            const result = await aiService.refineGoal(type, goal[type], context);
            if (result.refinedValue) {
                setGoal(prev => ({ ...prev, [type]: result.refinedValue }));
                setExplanation(prev => ({ ...prev, [type]: result.explanation }));
            }
        } catch (error) {
            console.error('Refinement failed', error);
        } finally {
            setIsRefining(prev => ({ ...prev, [type]: false }));
        }
    };

    const handleAnalyze = async () => {
        if (!aiService || !goal.title) return;
        setIsAnalyzing(true);
        try {
            const result = await aiService.analyzeGoal(goal.title, goal.description);
            setAnalysis(result);
            if (result.category) {
                setGoal(prev => ({ ...prev, category: result.category as ResolutionCategory }));
            }
            setStep(2);
        } catch (error) {
            console.error('Analysis failed', error);
            setStep(2);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const finish = () => {
        const resolution: Resolution = {
            ...goal,
            id: crypto.randomUUID(),
            startDate: new Date().toISOString(),
            milestones: (analysis?.suggestedMilestones || []).map((m: string) => ({
                id: crypto.randomUUID(),
                title: m,
                targetDate: goal.targetDate,
                completed: false,
            })),
            priority: 3,
            currentValue: 0,
            status: 'on track',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        onComplete(resolution);
    };

    return (
        <div className="max-w-2xl mx-auto py-12 px-6">
            <div className="mb-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-indigo-600 text-white mb-6 shadow-xl shadow-indigo-200 dark:shadow-none">
                    <Target className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-extrabold text-zinc-900 dark:text-white mb-3">Set a New Benchmark</h2>
                <p className="text-zinc-500 dark:text-zinc-400">Let's craft a goal that you'll actually stick to.</p>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[32px] p-8 shadow-xl shadow-zinc-200/50 dark:shadow-none">
                {step === 1 ? (
                    <div className="space-y-8">
                        <div className="space-y-2">
                            <div className="flex justify-between items-end ml-1">
                                <label className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Goal Title</label>
                                {goal.title && (
                                    <button
                                        onClick={() => handleRefine('title')}
                                        disabled={isRefining.title}
                                        className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline disabled:opacity-50"
                                    >
                                        <Sparkles className={cn("w-3 h-3", isRefining.title && "animate-spin")} />
                                        Optimize Title
                                    </button>
                                )}
                            </div>
                            <div className="relative group">
                                <input
                                    type="text"
                                    placeholder="e.g., Read 24 books this year"
                                    spellCheck="true"
                                    lang="en"
                                    autoCorrect="on"
                                    autoCapitalize="sentences"
                                    className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                    value={goal.title}
                                    onChange={e => {
                                        setGoal(prev => ({ ...prev, title: e.target.value }));
                                        if (explanation.title) setExplanation(prev => ({ ...prev, title: '' }));
                                    }}
                                />
                            </div>
                            {explanation.title && (
                                <p className="text-[10px] text-indigo-500 font-medium px-2 leading-tight italic">
                                    💡 AI: {explanation.title}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-end ml-1">
                                <label className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Why is this important?</label>
                                {goal.description && (
                                    <button
                                        onClick={() => handleRefine('description')}
                                        disabled={isRefining.description}
                                        className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline disabled:opacity-50"
                                    >
                                        <Sparkles className={cn("w-3 h-3", isRefining.description && "animate-spin")} />
                                        Suggest Deeper Meaning
                                    </button>
                                )}
                            </div>
                            <textarea
                                placeholder="Briefly describe your motivation..."
                                rows={3}
                                spellCheck="true"
                                lang="en"
                                autoCorrect="on"
                                autoCapitalize="sentences"
                                className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none font-medium leading-relaxed"
                                value={goal.description}
                                onChange={e => {
                                    setGoal(prev => ({ ...prev, description: e.target.value }));
                                    if (explanation.description) setExplanation(prev => ({ ...prev, description: '' }));
                                }}
                            />
                            {explanation.description && (
                                <p className="text-[10px] text-indigo-500 font-medium px-2 leading-tight italic">
                                    ✨ Insight: {explanation.description}
                                </p>
                            )}
                        </div>

                        <button
                            onClick={handleAnalyze}
                            disabled={!goal.title || isAnalyzing}
                            className="w-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50"
                        >
                            {isAnalyzing ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                    AI is Analyzing...
                                </>
                            ) : (
                                <>
                                    Analyze with AI <Sparkles className="w-4 h-4 fill-current" />
                                </>
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {analysis && (
                            <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-2xl">
                                <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-sm mb-3">
                                    <Sparkles className="w-4 h-4" />
                                    AI Suggestions
                                </div>
                                <ul className="space-y-2">
                                    {analysis.suggestions?.map((s: string, i: number) => (
                                        <li key={i} className="text-sm text-indigo-600 dark:text-indigo-400 flex gap-2">
                                            <ChevronRight className="w-4 h-4 shrink-0 mt-0.5" />
                                            {s}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-zinc-900 dark:text-zinc-100 ml-1">Category</label>
                                <select
                                    className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none"
                                    value={goal.category}
                                    onChange={e => setGoal(prev => ({ ...prev, category: e.target.value as ResolutionCategory }))}
                                >
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-zinc-900 dark:text-zinc-100 ml-1">Target Date</label>
                                <input
                                    type="date"
                                    className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                    value={goal.targetDate}
                                    onChange={e => setGoal(prev => ({ ...prev, targetDate: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-zinc-900 dark:text-zinc-100 ml-1">Target Number</label>
                                <input
                                    type="number"
                                    placeholder="e.g., 24"
                                    className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                    onChange={e => setGoal(prev => ({ ...prev, targetValue: Number(e.target.value) }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-zinc-900 dark:text-zinc-100 ml-1">Unit</label>
                                <input
                                    type="text"
                                    placeholder="e.g., books"
                                    className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                    value={goal.unit}
                                    onChange={e => setGoal(prev => ({ ...prev, unit: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button
                                onClick={() => setStep(1)}
                                className="flex-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 py-4 rounded-2xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                            >
                                Back
                            </button>
                            <button
                                onClick={finish}
                                className="flex-[2] bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
                            >
                                Complete Setup <CheckCircle2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-8 flex justify-center gap-2">
                <div className={cn("w-2 h-2 rounded-full transition-all", step === 1 ? "w-8 bg-indigo-600" : "bg-zinc-300 dark:bg-zinc-700")} />
                <div className={cn("w-2 h-2 rounded-full transition-all", step === 2 ? "w-8 bg-indigo-600" : "bg-zinc-300 dark:bg-zinc-700")} />
            </div>
        </div>
    );
};
