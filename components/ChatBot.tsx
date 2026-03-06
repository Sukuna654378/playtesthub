'use client';

import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

// Simple Markdown Renderer
function renderMarkdown(text: string) {
    if (!text) return null;
    
    // Split into paragraphs
    const paragraphs = text.split('\n\n');
    
    return paragraphs.map((p, i) => {
        // Handle headers
        if (p.startsWith('### ')) {
            return <h3 key={i} className="text-base font-black mt-4 mb-2 text-indigo-600 dark:text-indigo-400">{p.replace('### ', '')}</h3>;
        }
        if (p.startsWith('## ')) {
            return <h2 key={i} className="text-lg font-black mt-4 mb-2 text-indigo-700 dark:text-indigo-300">{p.replace('## ', '')}</h2>;
        }
        
        // Handle bold
        let content: any = p;
        const boldRegex = /\*\*(.*?)\*\*/g;
        const parts = [];
        let lastIndex = 0;
        let match;
        
        while ((match = boldRegex.exec(p)) !== null) {
            parts.push(p.substring(lastIndex, match.index));
            parts.push(<strong key={match.index} className="font-black text-indigo-600 dark:text-indigo-400">{match[1]}</strong>);
            lastIndex = boldRegex.lastIndex;
        }
        parts.push(p.substring(lastIndex));
        
        // Handle lists
        if (p.includes('\n* ') || p.startsWith('* ')) {
            const items = p.split('\n* ').map(item => item.replace(/^\* /, ''));
            return (
                <ul key={i} className="space-y-1 my-2">
                    {items.map((item, j) => (
                        <li key={j} className="flex gap-2">
                            <span className="text-indigo-500 mt-1.5">•</span>
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            );
        }

        return <p key={i} className="mb-2 leading-relaxed">{parts.length > 1 ? parts : p}</p>;
    });
}

function TypewriterMessage({ content, isNew }: { content: string, isNew: boolean }) {
    const [displayedContent, setDisplayedContent] = useState(isNew ? '' : content);
    
    useEffect(() => {
        if (!isNew) return;
        
        let index = 0;
        const interval = setInterval(() => {
            setDisplayedContent(content.slice(0, index));
            index += 2; // Output two characters at a time for better speed feeling
            if (index > content.length) {
                clearInterval(interval);
            }
        }, 10);
        
        return () => clearInterval(interval);
    }, [content, isNew]);

    return <div>{renderMarkdown(displayedContent)}</div>;
}

export default function ChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: [...messages, userMessage] }),
            });

            if (!response.ok) throw new Error('Chat failed');
            const data = await response.json();
            
            setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
        } catch (error) {
            setMessages((prev) => [...prev, { role: 'assistant', content: "Sorry, I had an error processing your request." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-auto">
            <div className="pointer-events-auto flex flex-col items-end">
            {/* Chat Window */}
            {isOpen && (
            <div className="mb-4 w-80 md:w-96 h-[500px] bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
                {/* Header */}
                <div className="p-5 bg-slate-900 dark:bg-black text-white flex justify-between items-center border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-bold shadow-lg shadow-indigo-500/20">
                            🤖
                        </div>
                        <div>
                            <p className="font-black text-sm tracking-tight text-white">PlayTestHub AI</p>
                            <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Mistral powered</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsOpen(false)} 
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                    >
                        ✕
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-hide">
                    {messages.length === 0 && (
                        <div className="text-center py-10 space-y-4">
                            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto text-3xl">
                                👋
                            </div>
                            <div>
                                <h4 className="font-black text-slate-900 dark:text-white">Welcome back!</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-500 font-medium">How can I help you improve your game today?</p>
                            </div>
                        </div>
                    )}
                    {messages.map((m, i) => (
                        <div
                            key={i}
                            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={cn(
                                    "max-w-[85%] p-4 rounded-3xl text-sm font-medium",
                                    m.role === 'user'
                                        ? "bg-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-500/20"
                                        : "bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tl-none border border-slate-100 dark:border-slate-700/50"
                                )}
                            >
                                {m.role === 'assistant' ? (
                                    <TypewriterMessage content={m.content} isNew={i === messages.length - 1} />
                                ) : (
                                    m.content
                                )}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-3xl rounded-tl-none border border-slate-100 dark:border-slate-700/50">
                                <div className="flex gap-1.5">
                                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-5 border-t border-slate-50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
                    <div className="flex gap-2 relative group">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Type your question..."
                            className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white transition-all shadow-sm"
                        />
                        <button
                            onClick={handleSend}
                            disabled={loading || !input.trim()}
                            className="bg-indigo-600 text-white px-4 rounded-2xl hover:bg-indigo-700 disabled:opacity-50 transition-all font-bold flex items-center justify-center"
                        >
                            🚀
                        </button>
                    </div>
                    <p className="text-[9px] text-center mt-3 text-slate-400 dark:text-slate-600 font-bold uppercase tracking-widest leading-none">
                        Mistral AI and PlayTestHub results are advisory
                    </p>
                </div>
            </div>
            )}

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "w-16 h-16 rounded-3xl shadow-2xl flex items-center justify-center text-2xl transition-all duration-500 transform hover:scale-110 active:scale-95 group relative overflow-hidden",
                    isOpen 
                        ? "bg-slate-900 dark:bg-black text-white rotate-90" 
                        : "bg-indigo-600 text-white shadow-indigo-500/20"
                )}
            >
                <div className="absolute inset-0 bg-linear-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                {isOpen ? '✕' : '💬'}
            </button>
        </div>
    </div>
    );
}
