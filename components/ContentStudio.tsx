import React, { useState, useEffect } from 'react';
import { Send, Copy, RefreshCw, CheckCircle, Sparkles, Feather, Hash, Facebook, Instagram, MessageCircle, FileText, Smile, AlignLeft, History, Monitor, Smartphone, ThumbsUp, MessageSquare, Share2, MoreHorizontal, Heart, Bookmark } from 'lucide-react';
import { generateMarketingContent } from '../services/aiService';
import { ContentRequest } from '../types';

// Mock Mockup Components
const FacebookMockup = ({ content }: { content: string }) => (
  <div className="bg-[#1e293b] rounded-xl border border-white/10 overflow-hidden max-w-md mx-auto shadow-2xl">
    <div className="p-4 flex items-center justify-between border-b border-white/5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs">SAR</div>
        <div>
          <p className="text-sm font-bold text-white">SAR Industries Network</p>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <span>Just now</span>
            <span>•</span>
            <GlobeIcon />
          </div>
        </div>
      </div>
      <MoreHorizontal className="w-5 h-5 text-slate-400" />
    </div>
    <div className="p-4 text-sm text-slate-200 whitespace-pre-wrap font-light leading-relaxed">
      {content || "Your generated Facebook post will appear here..."}
    </div>
    {/* Fake Image Placeholder */}
    <div className="h-48 bg-slate-800/50 flex items-center justify-center border-y border-white/5">
      <div className="text-slate-500 flex flex-col items-center gap-2">
        <ImageIcon />
        <span className="text-xs">Image/Video Placeholder</span>
      </div>
    </div>
    <div className="px-4 py-3 flex items-center justify-between border-b border-white/5 text-xs text-slate-400">
       <div className="flex items-center gap-1">
         <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center"><ThumbsUp className="w-2.5 h-2.5 text-white" /></div>
         <span>42 others</span>
       </div>
       <div className="flex gap-3">
         <span>5 Comments</span>
         <span>2 Shares</span>
       </div>
    </div>
    <div className="grid grid-cols-3 p-2 gap-1">
      <button className="flex items-center justify-center gap-2 py-2 hover:bg-white/5 rounded-lg text-slate-400 text-sm font-medium transition-colors">
        <ThumbsUp className="w-4 h-4" /> Like
      </button>
      <button className="flex items-center justify-center gap-2 py-2 hover:bg-white/5 rounded-lg text-slate-400 text-sm font-medium transition-colors">
        <MessageSquare className="w-4 h-4" /> Comment
      </button>
      <button className="flex items-center justify-center gap-2 py-2 hover:bg-white/5 rounded-lg text-slate-400 text-sm font-medium transition-colors">
        <Share2 className="w-4 h-4" /> Share
      </button>
    </div>
  </div>
);

const InstagramMockup = ({ content }: { content: string }) => (
  <div className="bg-black rounded-3xl border border-white/10 overflow-hidden max-w-sm mx-auto shadow-2xl">
    <div className="p-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 p-[2px]">
           <div className="w-full h-full bg-black rounded-full flex items-center justify-center overflow-hidden">
             <span className="text-[8px] font-bold">SAR</span>
           </div>
        </div>
        <span className="text-sm font-semibold text-white">sar.industries</span>
      </div>
      <MoreHorizontal className="w-5 h-5 text-white" />
    </div>
    <div className="aspect-square bg-slate-900 flex items-center justify-center text-slate-600 border-y border-white/10">
      <span className="text-xs">1080x1080 Media</span>
    </div>
    <div className="p-3 space-y-3">
      <div className="flex justify-between items-center">
        <div className="flex gap-4">
           <Heart className="w-6 h-6 text-white" />
           <MessageCircle className="w-6 h-6 text-white -rotate-90" />
           <Send className="w-6 h-6 text-white" />
        </div>
        <Bookmark className="w-6 h-6 text-white" />
      </div>
      <div className="text-sm font-semibold text-white">2,492 likes</div>
      <div className="text-sm text-slate-200">
        <span className="font-semibold mr-2 text-white">sar.industries</span>
        <span className="whitespace-pre-wrap font-light">{content || "Your caption..."}</span>
      </div>
    </div>
  </div>
);

const WhatsAppMockup = ({ content }: { content: string }) => (
    <div className="bg-[#0b141a] rounded-3xl border border-white/10 overflow-hidden max-w-sm mx-auto shadow-2xl relative h-[400px]">
        {/* Header */}
        <div className="bg-[#1f2c34] p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-600"></div>
            <div>
                <p className="text-sm font-semibold text-white">Business Client</p>
                <p className="text-[10px] text-slate-400">online</p>
            </div>
        </div>
        {/* Message Area */}
        <div className="p-4 h-full bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] opacity-80">
            <div className="bg-[#005c4b] p-3 rounded-lg rounded-tr-none text-sm text-[#e9edef] shadow-md ml-auto max-w-[85%] relative">
                {content || "Your generated message..."}
                <div className="flex justify-end items-center gap-1 mt-1">
                    <span className="text-[10px] text-slate-300/70">10:42 AM</span>
                    <CheckCircle className="w-3 h-3 text-[#53bdeb]" />
                </div>
            </div>
        </div>
    </div>
);

const ContentStudio: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  
  const [formData, setFormData] = useState<ContentRequest>({
    topic: '',
    tone: 'Professional',
    platform: 'facebook',
    audience: 'Business Leaders',
    length: 'medium',
    includeEmojis: true,
    includeHashtags: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.topic) return;

    setLoading(true);
    const content = await generateMarketingContent(formData);
    setResult(content);
    setHistory(prev => [content, ...prev].slice(0, 5)); // Keep last 5
    setLoading(false);
    setCopied(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getPlatformIcon = (platform: string) => {
    switch(platform) {
      case 'facebook': return <Facebook className="w-4 h-4 text-blue-500" />;
      case 'instagram': return <Instagram className="w-4 h-4 text-pink-500" />;
      case 'whatsapp': return <MessageCircle className="w-4 h-4 text-green-500" />;
      case 'messenger': return <MessageCircle className="w-4 h-4 text-blue-400" />;
      default: return <FileText className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <div className="max-w-full h-full flex flex-col xl:flex-row gap-6 animate-slide-up pb-4">
      {/* Input Section */}
      <div className="w-full xl:w-[400px] flex-shrink-0 flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Feather className="w-6 h-6 text-indigo-400" />
            Content Studio
          </h2>
          <p className="text-slate-400 text-sm">Generate high-converting copy for all your social channels and messaging apps.</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-6 rounded-2xl space-y-5 shadow-xl border border-white/5 relative overflow-hidden">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Platform</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                {getPlatformIcon(formData.platform)}
              </div>
              <select 
                className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl pl-11 pr-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all appearance-none cursor-pointer hover:border-slate-600 capitalize text-sm"
                value={formData.platform}
                onChange={(e) => setFormData({...formData, platform: e.target.value as any})}
              >
                <option value="facebook">Facebook Post</option>
                <option value="instagram">Instagram Caption</option>
                <option value="whatsapp">WhatsApp Message</option>
                <option value="messenger">Facebook Messenger</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Topic / Keywords</label>
            <textarea 
              className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none h-28 resize-none transition-all placeholder:text-slate-600 hover:border-slate-600 custom-scrollbar text-sm"
              placeholder="e.g. The impact of AI on digital marketing efficiency..."
              value={formData.topic}
              onChange={(e) => setFormData({...formData, topic: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Audience</label>
              <input 
                type="text"
                className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 hover:border-slate-600 text-sm"
                placeholder="e.g. CTOs"
                value={formData.audience}
                onChange={(e) => setFormData({...formData, audience: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Tone</label>
              <div className="relative group">
                <select 
                  className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all appearance-none cursor-pointer hover:border-slate-600 text-sm"
                  value={formData.tone}
                  onChange={(e) => setFormData({...formData, tone: e.target.value})}
                >
                  <option value="Professional">Professional</option>
                  <option value="Witty">Witty & Casual</option>
                  <option value="Urgent">Urgent / Sales</option>
                  <option value="Empathetic">Empathetic</option>
                </select>
              </div>
            </div>
          </div>

          {/* Advanced Options */}
          <div className="bg-white/5 rounded-xl p-4 space-y-4 border border-white/5">
             <div className="space-y-2">
               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <AlignLeft className="w-3 h-3" />
                  Length
               </label>
               <div className="grid grid-cols-3 gap-2 bg-[#0f172a]/50 p-1 rounded-lg border border-slate-700/50">
                 {['short', 'medium', 'long'].map((len) => (
                   <button
                     key={len}
                     type="button"
                     onClick={() => setFormData({...formData, length: len as any})}
                     className={`py-1.5 rounded-md text-xs font-medium transition-all capitalize ${
                       formData.length === len 
                         ? 'bg-indigo-600 text-white shadow-sm' 
                         : 'text-slate-400 hover:text-white hover:bg-white/5'
                     }`}
                   >
                     {len}
                   </button>
                 ))}
               </div>
             </div>
             
             <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer group flex-1">
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.includeEmojis ? 'bg-indigo-600 border-indigo-600' : 'border-slate-600 bg-transparent group-hover:border-slate-500'}`}>
                     {formData.includeEmojis && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <input type="checkbox" className="hidden" checked={formData.includeEmojis} onChange={(e) => setFormData({...formData, includeEmojis: e.target.checked})} />
                  <span className="text-sm text-slate-300 group-hover:text-white flex items-center gap-1.5"><Smile className="w-3.5 h-3.5" /> Emojis</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer group flex-1">
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.includeHashtags ? 'bg-indigo-600 border-indigo-600' : 'border-slate-600 bg-transparent group-hover:border-slate-500'}`}>
                     {formData.includeHashtags && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <input type="checkbox" className="hidden" checked={formData.includeHashtags} onChange={(e) => setFormData({...formData, includeHashtags: e.target.checked})} />
                  <span className="text-sm text-slate-300 group-hover:text-white flex items-center gap-1.5"><Hash className="w-3.5 h-3.5" /> Hashtags</span>
                </label>
             </div>
          </div>

          <button 
            type="submit"
            disabled={loading || !formData.topic}
            className={`w-full flex items-center justify-center py-4 px-6 rounded-xl text-sm font-bold text-white transition-all duration-300 shadow-lg group relative overflow-hidden
              ${loading 
                ? 'bg-slate-800 cursor-not-allowed text-slate-400' 
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 hover:shadow-indigo-500/25'}
            `}
          >
             <span className="relative z-10 flex items-center">
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Creating Magic...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                  Generate Content
                </>
              )}
            </span>
            {!loading && <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>}
          </button>
        </form>

        {/* Recent History Sidebar */}
        {history.length > 0 && (
          <div className="glass-card rounded-2xl p-4 border border-white/5 animate-fade-in">
             <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <History className="w-3 h-3" /> Recent History
             </h4>
             <div className="space-y-2">
                {history.map((item, idx) => (
                   <div key={idx} onClick={() => setResult(item)} className="p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer border border-transparent hover:border-white/10 transition-all group">
                      <p className="text-xs text-slate-300 line-clamp-2">{item}</p>
                   </div>
                ))}
             </div>
          </div>
        )}
      </div>

      {/* Output & Preview Section */}
      <div className="flex-1 min-h-[500px] flex flex-col gap-6">
        {/* Toggle Bar */}
        <div className="flex justify-end gap-2">
           <div className="bg-[#0f172a] p-1 rounded-xl border border-white/10 flex">
              <button 
                onClick={() => setShowPreview(false)}
                className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${!showPreview ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                <FileText className="w-3.5 h-3.5" /> Text View
              </button>
              <button 
                onClick={() => setShowPreview(true)}
                className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${showPreview ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                <Monitor className="w-3.5 h-3.5" /> Platform Preview
              </button>
           </div>
        </div>

        <div className="flex-1 glass-card rounded-2xl flex flex-col overflow-hidden shadow-2xl border border-white/5 relative">
          {/* Header */}
          <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/5 backdrop-blur-md z-10">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <h3 className="font-semibold text-white">
                 {showPreview ? 'Live Platform Preview' : 'Generated Output'}
              </h3>
            </div>
            {result && (
              <button 
                onClick={handleCopy}
                className={`flex items-center text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${
                  copied 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10 hover:text-white'
                }`}
              >
                {copied ? <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                {copied ? 'Copied' : 'Copy Text'}
              </button>
            )}
          </div>
          
          <div className="flex-1 p-8 overflow-y-auto bg-[#020617]/40 custom-scrollbar relative flex flex-col items-center justify-center">
            {result ? (
              showPreview ? (
                <div className="w-full max-w-2xl animate-fade-in">
                   {formData.platform === 'facebook' && <FacebookMockup content={result} />}
                   {formData.platform === 'instagram' && <InstagramMockup content={result} />}
                   {(formData.platform === 'whatsapp' || formData.platform === 'messenger') && <WhatsAppMockup content={result} />}
                </div>
              ) : (
                <div className="prose prose-invert max-w-none w-full animate-fade-in">
                   <div className="whitespace-pre-wrap text-slate-300 text-lg leading-relaxed font-light p-6">
                      {result}
                   </div>
                </div>
              )
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500/50">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500/10 to-purple-500/10 flex items-center justify-center mb-6 border border-white/5">
                   <Send className="w-10 h-10 text-indigo-400/50 ml-1 mt-1 animate-float" />
                </div>
                <h3 className="text-xl font-medium text-slate-400 mb-2">Content Canvas</h3>
                <p className="text-sm max-w-xs text-center text-slate-500">
                  Your AI-generated masterpieces will appear here. Start by filling out the form on the left.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// SVG Helpers for Mockups
const GlobeIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="#94a3b8"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"></path></svg>
);
const ImageIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
);

export default ContentStudio;