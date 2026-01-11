import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProgressLog, Resolution } from '@/types';
import { AIService } from '@/lib/ai';

interface LoggingInterfaceProps {
    onSendMessage: (text: string) => Promise<void>;
    logs: ProgressLog[];
    resolutions: Resolution[];
    isProcessing: boolean;
    aiService: AIService | null;
}

export const LoggingInterface: React.FC<LoggingInterfaceProps> = ({
    onSendMessage,
    logs,
    resolutions,
    isProcessing,
    aiService
}) => {
    const [input, setInput] = useState('');
    const [isRefining, setIsRefining] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const handleRefineLog = async () => {
        if (!aiService || !input.trim() || isRefining) return;
        setIsRefining(true);
        try {
            const result = await aiService.refineLog(input);
            if (result.refinedValue) {
                setInput(result.refinedValue);
            }
        } catch (error) {
            console.error('Refinement failed', error);
        } finally {
            setIsRefining(false);
        }
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs, isProcessing]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isProcessing) return;

        const message = input;
        setInput('');
        await onSendMessage(message);
    };

    return (
        <div className="flex flex-col h-[600px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-800/50">
                <div>
                    <h3 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-indigo-500" />
                        AI Progress Assistant
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1">Log updates in plain English</p>
                </div>
            </div>

            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
            >
                {logs.length === 0 && !isProcessing && (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                        <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-800">
                            <Bot className="w-8 h-8 text-zinc-400" />
                        </div>
                        <div className="max-w-[200px]">
                            <p className="text-sm font-medium text-zinc-900 dark:text-white">Start your journey</p>
                            <p className="text-xs text-zinc-500 mt-1">Tell me about your progress today, e.g., "I went to the gym for an hour"</p>
                        </div>
                    </div>
                )}

                {logs.slice().reverse().map((log) => {
                    const resolution = resolutions.find(r => r.id === log.resolutionId);
                    return (
                        <div key={log.id} className="space-y-4">
                            <div className="flex justify-end">
                                <div className="max-w-[80%] bg-indigo-600 text-white rounded-2xl rounded-tr-none p-4 shadow-sm">
                                    <p className="text-sm leading-relaxed">{log.content}</p>
                                    <p className="text-[10px] mt-2 opacity-70 font-medium">
                                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>

                            {log.aiFeedback && (
                                <div className="flex justify-start">
                                    <div className="max-w-[90%] bg-zinc-100 dark:bg-zinc-800 rounded-2xl rounded-tl-none p-4 border border-zinc-200 dark:border-zinc-700">
                                        <div className="flex items-center gap-2 mb-2 text-indigo-600 dark:text-indigo-400">
                                            <Bot className="w-4 h-4" />
                                            <span className="text-[10px] font-bold uppercase tracking-wider">Assistant</span>
                                            {resolution && (
                                                <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/50 px-2 py-0.5 rounded-full">
                                                    {resolution.title}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed italic">
                                            "{log.aiFeedback}"
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}

                {isProcessing && (
                    <div className="flex justify-start">
                        <div className="bg-zinc-100 dark:bg-zinc-800 rounded-2xl rounded-tl-none p-4 animate-pulse border border-zinc-200 dark:border-zinc-700">
                            <div className="flex gap-1">
                                <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce"></div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <form onSubmit={handleSubmit} className="p-6 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50">
                <div className="relative group">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isProcessing || isRefining}
                        spellCheck="true"
                        lang="en"
                        autoCorrect="on"
                        autoCapitalize="sentences"
                        placeholder="How did you do today?"
                        className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl py-4 pl-6 pr-28 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm group-hover:shadow-md disabled:opacity-50"
                    />
                    <div className="absolute right-2 top-2 bottom-2 flex gap-2">
                        {input.trim() && (
                            <button
                                type="button"
                                onClick={handleRefineLog}
                                disabled={isProcessing || isRefining}
                                className="aspect-square bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center transition-all hover:bg-indigo-100 dark:hover:bg-indigo-900/50 disabled:opacity-50"
                                title="Optimize text with AI"
                            >
                                <Sparkles className={cn("w-4 h-4", isRefining && "animate-spin")} />
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={!input.trim() || isProcessing || isRefining}
                            className="aspect-square bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 text-white rounded-xl flex items-center justify-center transition-all active:scale-95 shadow-lg shadow-indigo-100 dark:shadow-none"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};
