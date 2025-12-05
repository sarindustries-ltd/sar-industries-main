import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Trash2, Sparkles, Lightbulb, History, ChevronRight, MessageSquare } from 'lucide-react';
import { getChatResponse } from '../services/aiService';
import { ChatMessage } from '../types';

const ChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [promptHistory, setPromptHistory] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    "Analyze current SEO trends for 2025",
    "Write a catchy slogan for a coffee brand",
    "How do I optimize Facebook Ad spend?",
    "Explain 'Programmatic Advertising' to a beginner"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e?: React.FormEvent, textOverride?: string) => {
    if (e) e.preventDefault();
    const textToSend = textOverride || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: textToSend, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Update History
    setPromptHistory(prev => {
      const filtered = prev.filter(p => p !== textToSend);
      return [textToSend, ...filtered].slice(0, 20);
    });

    const apiHistory = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const responseText = await getChatResponse(userMsg.text, apiHistory);
    
    const botMsg: ChatMessage = { role: 'model', text: responseText, timestamp: new Date() };
    setMessages(prev => [...prev, botMsg]);
    setLoading(false);
  };

  const clearChat = () => {
    setMessages([]);
  };

  const loadFromHistory = (text: string) => {
    setInput(text);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6 animate-slide-up">
      {/* History Sidebar */}
      <div className="hidden lg:flex w-72 flex-col glass-card rounded-2xl border border-white/5 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-white/5 bg-white/5 flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-400" />
          <h3 className="font-bold text-white text-sm">Recent Prompts</h3>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {promptHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-slate-500 gap-2">
              <MessageSquare className="w-8 h-8 opacity-20" />
              <p className="text-xs">No history yet</p>
            </div>
          ) : (
            promptHistory.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => loadFromHistory(prompt)}
                className="w-full text-left p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all group relative overflow-hidden"
              >
                <p className="text-xs text-slate-300 group-hover:text-white line-clamp-2 pr-4 transition-colors">
                  {prompt}
                </p>
                <ChevronRight className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-600 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-0 -translate-x-2" />
              </button>
            ))
          )}
        </div>
        {promptHistory.length > 0 && (
          <div className="p-3 border-t border-white/5 bg-[#0f172a]/50">
             <button 
               onClick={() => setPromptHistory([])}
               className="w-full py-2 text-xs font-medium text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
             >
               Clear History
             </button>
          </div>
        )}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col glass-card rounded-2xl overflow-hidden shadow-2xl border border-white/5 relative">
        {/* Header */}
        <div className="p-4 border-b border-white/5 bg-white/5 backdrop-blur-md flex justify-between items-center z-10">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute inset-0 bg-indigo-500 blur-lg opacity-20 rounded-full group-hover:opacity-40 transition-opacity"></div>
              <div className="relative p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg border border-white/10">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-[#020617] rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-white text-lg tracking-tight">SAR Assistant</h3>
              <p className="text-xs text-indigo-200/60 font-medium">Always online • Gemini 2.5 Flash</p>
            </div>
          </div>
          {messages.length > 0 && (
            <button 
              onClick={clearChat} 
              className="p-2.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all border border-transparent hover:border-rose-500/20" 
              title="Clear Chat"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-transparent custom-scrollbar relative">
          {messages.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
              <div className="w-20 h-20 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.1)]">
                <Bot className="w-10 h-10 text-indigo-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">How can I help you today?</h2>
              <p className="text-slate-400 text-center max-w-md mb-8">
                I can help you write content, analyze marketing strategies, or answer questions about digital trends.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                {quickPrompts.map((prompt, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleSend(undefined, prompt)}
                    className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-500/30 rounded-xl text-left text-sm text-slate-300 hover:text-white transition-all flex items-center gap-3 group"
                  >
                    <Lightbulb className="w-4 h-4 text-indigo-500 group-hover:text-indigo-400" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className={`flex max-w-[85%] md:max-w-[70%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-3`}>
                  {/* Avatar */}
                  <div className={`
                    flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-lg border
                    ${msg.role === 'user' ? 'bg-indigo-600 border-indigo-400' : 'bg-[#1e293b] border-slate-600'}
                  `}>
                    {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-indigo-400" />}
                  </div>

                  {/* Bubble */}
                  <div className={`
                    p-5 rounded-2xl text-sm leading-relaxed shadow-md backdrop-blur-sm
                    ${msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-900/20' 
                      : 'bg-[#1e293b]/80 text-slate-200 rounded-tl-none border border-white/5 shadow-black/20'}
                  `}>
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                    <div className={`text-[10px] mt-2 opacity-50 text-right ${msg.role === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                      {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
          
          {loading && (
            <div className="flex justify-start animate-fade-in">
               <div className="flex flex-row items-end gap-3">
                 <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#1e293b] border border-slate-600 flex items-center justify-center shadow-lg">
                   <Bot className="w-4 h-4 text-indigo-400" />
                 </div>
                 <div className="bg-[#1e293b]/80 backdrop-blur-sm border border-white/5 rounded-2xl rounded-tl-none px-4 py-4 shadow-md">
                    <div className="flex space-x-1.5">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                 </div>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-5 bg-white/5 backdrop-blur-md border-t border-white/5">
          <form onSubmit={(e) => handleSend(e)} className="relative flex items-center group">
            <input 
              type="text"
              className="w-full bg-[#0f172a]/60 border border-white/10 text-white rounded-xl pl-5 pr-14 py-4 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none shadow-inner transition-all placeholder:text-slate-500"
              placeholder="Type your message here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button 
              type="submit"
              disabled={!input.trim() || loading}
              className={`
                absolute right-2 p-2.5 rounded-lg transition-all duration-200 flex items-center justify-center
                ${!input.trim() || loading 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg hover:shadow-indigo-500/25 hover:scale-105 active:scale-95'}
              `}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-center text-[10px] text-slate-500 mt-3 font-medium">AI can make mistakes. Please verify important information.</p>
        </div>
      </div>
    </div>
  );
};

export default ChatAssistant;