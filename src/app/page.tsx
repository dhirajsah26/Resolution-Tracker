"use client";

import React, { useState, ChangeEvent } from 'react';
import { usePersistence } from '@/hooks/usePersistence';
import { AIService } from '@/lib/ai';
import { Dashboard } from '@/components/Dashboard';
import { GoalWizard } from '@/components/GoalWizard';
import { Key, Sparkles, AlertCircle } from 'lucide-react';
import { Resolution } from '@/types';

export default function Home() {
    const {
        data,
        isLoading,
        addResolution,
        addLog,
        updateResolution,
        deleteResolution,
        updateMilestone,
        updateApiKey
    } = usePersistence();
    const [showWizard, setShowWizard] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [apiKeyInput, setApiKeyInput] = useState('');

    const aiService = data.apiKey ? new AIService(data.apiKey) : null;

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    // If no API key, show setup screen
    if (!data.apiKey) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 p-6">
                <div className="max-w-md w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[32px] p-10 shadow-xl">
                    <div className="bg-indigo-100 dark:bg-indigo-900/30 w-16 h-16 rounded-3xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-8 mx-auto">
                        <Key className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-black text-center mb-4">Anthropic API Key</h2>
                    <p className="text-center text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
                        To enable intelligent tracking and AI analysis, please provide an Anthropic API Key.
                        This is stored locally on your device.
                    </p>
                    <div className="space-y-6">
                        <input
                            type="password"
                            placeholder="sk-ant-..."
                            className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            value={apiKeyInput}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setApiKeyInput(e.target.value)}
                        />
                        <button
                            onClick={() => updateApiKey(apiKeyInput)}
                            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none"
                        >
                            Get Started <Sparkles className="w-4 h-4 fill-current" />
                        </button>
                    </div>
                    <div className="mt-8 flex items-center gap-2 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl text-[10px] text-zinc-400">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <p>Your key never leaves your browser directly to our servers. All calls go through the local API route.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="selection:bg-indigo-100 selection:text-indigo-900">
            {showWizard ? (
                <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
                    <nav className="p-8 max-w-7xl mx-auto flex justify-between items-center">
                        <button onClick={() => setShowWizard(false)} className="text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors">
                            Cancel setup
                        </button>
                    </nav>
                    <GoalWizard
                        aiService={aiService}
                        onComplete={(res: Resolution) => {
                            addResolution(res);
                            setShowWizard(false);
                        }}
                    />
                </div>
            ) : (
                <Dashboard
                    data={data}
                    onAddResolution={addResolution}
                    onAddLog={addLog}
                    onUpdateResolution={updateResolution}
                    onDeleteResolution={deleteResolution}
                    onUpdateMilestone={updateMilestone}
                    isProcessing={isProcessing}
                    setIsProcessing={setIsProcessing}
                    aiService={aiService}
                    onOpenWizard={() => setShowWizard(true)}
                />
            )}
        </div>
    );
}
