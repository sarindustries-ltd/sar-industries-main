import React, { useState, useMemo, memo } from 'react';
import { Cpu, Shield, Zap, Plus, Server, Settings, Wand2, Info, Key, Wifi, BarChart3, RefreshCcw, DollarSign, Activity, Check, GitMerge, Layers, Globe, Box, Workflow, Network, X, Eye, EyeOff, AlertCircle, Terminal, Image, Lock, UserCog, Trash2 } from 'lucide-react';
import { generateAgentConfiguration, validateAgentConnection } from '../services/aiService';
import { AgentConfig, FinancialModel, AiEngineBuilderProps, ModelProvider, HybridRule } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';
import { useNotification } from '../context/NotificationContext';

const mockUsageData = [
  { time: '00:00', tokens: 120 },
  { time: '04:00', tokens: 80 },
  { time: '08:00', tokens: 450 },
  { time: '12:00', tokens: 1200 },
  { time: '16:00', tokens: 980 },
  { time: '20:00', tokens: 600 },
  { time: '23:59', tokens: 200 },
];

// Prebuilt Model Templates
const MODEL_TEMPLATES = {
  google: [
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', desc: 'Fast, cost-effective for high volume.' },
    { id: 'gemini-3-pro-preview', name: 'Gemini 3.0 Pro', desc: 'High reasoning for complex tasks.' },
    { id: 'gemini-2.5-flash-image', name: 'Gemini Flash Image', desc: 'Vision and multimodal tasks.' }
  ],
  openai: [
    { id: 'gpt-4o', name: 'GPT-4o', desc: 'Omni model, high intelligence.' },
    { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', desc: 'Legacy high-performance model.' },
    { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', desc: 'Fast and cheap for simple tasks.' }
  ],
  anthropic: [
    { id: 'claude-3-opus', name: 'Claude 3 Opus', desc: 'Maximum intelligence and nuance.' },
    { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet', desc: 'Balanced speed and intelligence.' },
    { id: 'claude-3-haiku', name: 'Claude 3 Haiku', desc: 'Fastest, compact model.' }
  ],
  mistral: [
    { id: 'mistral-large', name: 'Mistral Large', desc: 'Top-tier open weight performance.' },
    { id: 'mixtral-8x22b', name: 'Mixtral 8x22B', desc: 'Mixture of Experts for efficiency.' }
  ]
};

const CAPABILITIES_LIST = [
  { id: 'Web Search', icon: Globe, description: 'Real-time internet access' },
  { id: 'Data Analysis', icon: BarChart3, description: 'Complex dataset processing' },
  { id: 'Code Execution', icon: Terminal, description: 'Sandboxed Python/JS runtime' },
  { id: 'Content Generation', icon: Zap, description: 'High-volume text production' },
  { id: 'Image Generation', icon: Image, description: 'DALL-E / Imagen integration' },
  { id: 'External API', icon: Network, description: 'Third-party webhook connectors' }
];

// Helper Tooltip Component - Memoized
const FormTooltip = memo(({ text }: { text: string }) => (
  <div className="group relative inline-block ml-1.5 align-middle">
    <Info className="w-3.5 h-3.5 text-slate-500 hover:text-indigo-400 cursor-help transition-colors" />
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 p-2.5 bg-slate-800 border border-slate-700/50 rounded-lg text-[10px] leading-relaxed text-slate-300 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none backdrop-blur-md">
      {text}
      <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800"></div>
    </div>
  </div>
));

const AiEngineBuilder: React.FC<AiEngineBuilderProps> = memo(({ agents = [], setAgents }) => {
  const { showNotification } = useNotification();
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isValidatingKey, setIsValidatingKey] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [viewTab, setViewTab] = useState<'overview' | 'config' | 'financials'>('overview');
  const [newPermission, setNewPermission] = useState('');
  
  const [agentForm, setAgentForm] = useState<Partial<AgentConfig>>({
    name: '',
    role: '',
    description: '',
    accessLevel: 'viewer',
    provider: 'google',
    capabilities: [],
    permissions: [],
    systemInstruction: '',
    modelId: 'gemini-2.5-flash',
    apiKey: '',
    connectionStatus: 'disconnected',
    tokenMetrics: {
      totalInputTokens: 0,
      totalOutputTokens: 0,
      costIncurred: 0,
      monthlyLimit: 500000
    },
    financials: {
      pricingModel: 'markup',
      baseCostPer1k: 0.0001,
      clientPricePer1k: 0.0003,
      totalRevenue: 0,
      profitMargin: 0
    },
    hybridConfig: {
      defaultModel: 'gemini-2.5-flash',
      fallbackModel: 'gemini-2.5-flash-lite',
      temperature: 0.7,
      rules: []
    }
  });

  const safeAgents = Array.isArray(agents) ? agents : [];

  const currentAgent = useMemo(() => 
    selectedAgentId ? safeAgents.find(a => a.id === selectedAgentId) : null, 
  [selectedAgentId, safeAgents]);

  const handleGenerateConfig = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    const config = await generateAgentConfiguration(prompt);
    if (config) {
      setAgentForm(prev => ({
        ...prev,
        ...config,
        status: 'deploying',
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${config.name || 'bot'}`
      }));
    }
    setIsGenerating(false);
  };

  const handleValidateKey = async () => {
    if (!agentForm.apiKey) {
      setValidationError('Please enter an API Key to validate.');
      showNotification('Please enter an API Key to validate.', 'error');
      return;
    }
    setIsValidatingKey(true);
    setValidationError(null);
    
    const result = await validateAgentConnection(agentForm.apiKey);
    setIsValidatingKey(false);
    
    if (result.valid) {
      setAgentForm(prev => ({
        ...prev,
        connectionStatus: 'connected',
        status: 'active'
      }));
      setValidationError(null);
      showNotification('API Key validated successfully! Connection active.', 'success');
    } else {
      setAgentForm(prev => ({
        ...prev,
        connectionStatus: 'invalid',
        status: 'error'
      }));
      setValidationError(result.error || 'Unknown validation error.');
      showNotification(result.error || 'Validation failed. Please check your API Key.', 'error');
    }
  };

  const updateFinancials = (field: keyof FinancialModel, value: any) => {
    const numValue = field === 'pricingModel' ? value : parseFloat(value) || 0;
    setAgentForm(prev => {
      const currentFin = prev.financials || { 
        pricingModel: 'markup', 
        baseCostPer1k: 0.0001, 
        clientPricePer1k: 0.0003, 
        totalRevenue: 0, 
        profitMargin: 0 
      } as FinancialModel;

      const newFin = { ...currentFin, [field]: numValue };
      const totalTokens = (prev.tokenMetrics?.totalInputTokens || 0) + (prev.tokenMetrics?.totalOutputTokens || 0);

      if (field === 'clientPricePer1k' || field === 'baseCostPer1k' || field === 'pricingModel') {
        const cost = field === 'baseCostPer1k' ? numValue : newFin.baseCostPer1k;
        const price = field === 'clientPricePer1k' ? numValue : newFin.clientPricePer1k;
        
        if (cost > 0) {
          newFin.profitMargin = ((price - cost) / cost) * 100;
        } else {
          newFin.profitMargin = 0;
        }
        if (['markup', 'tiered'].includes(newFin.pricingModel)) {
            newFin.totalRevenue = (totalTokens / 1000) * price;
        }
      }
      return { ...prev, financials: newFin };
    });
  };

  const handleSaveAgent = () => {
    if (agentForm.name) {
      const newAgentFull: AgentConfig = {
        id: selectedAgentId || Date.now().toString(),
        name: agentForm.name,
        role: agentForm.role || 'Agent',
        description: agentForm.description || '',
        status: agentForm.status || 'active',
        accessLevel: agentForm.accessLevel || 'viewer',
        capabilities: agentForm.capabilities || [],
        permissions: agentForm.permissions || [],
        systemInstruction: agentForm.systemInstruction || '',
        avatar: agentForm.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${agentForm.name}`,
        provider: agentForm.provider || 'google',
        modelId: agentForm.modelId || 'gemini-2.5-flash',
        apiKey: agentForm.apiKey,
        connectionStatus: agentForm.connectionStatus || 'disconnected',
        tokenMetrics: agentForm.tokenMetrics || { totalInputTokens: 0, totalOutputTokens: 0, costIncurred: 0, monthlyLimit: 500000 },
        financials: agentForm.financials || { pricingModel: 'markup', baseCostPer1k: 0.0001, clientPricePer1k: 0.0003, totalRevenue: 0, profitMargin: 0 },
        hybridConfig: agentForm.hybridConfig
      };

      if (selectedAgentId) {
        setAgents(safeAgents.map(a => a.id === selectedAgentId ? newAgentFull : a));
      } else {
        setAgents([...safeAgents, newAgentFull]);
      }
      
      setIsCreating(false);
      setSelectedAgentId(newAgentFull.id);
      setViewTab('overview');
      showNotification('Agent deployed successfully!', 'success');
    }
  };

  const handleSelectAgent = (agent: AgentConfig) => {
    setSelectedAgentId(agent.id);
    setIsCreating(false);
    setAgentForm(agent);
    setValidationError(null);
  };

  const handleCreateNew = () => {
    setIsCreating(true);
    setSelectedAgentId(null);
    setAgentForm({
        name: '',
        role: '',
        description: '',
        accessLevel: 'viewer',
        provider: 'google',
        capabilities: [],
        permissions: [],
        systemInstruction: '',
        modelId: 'gemini-2.5-flash',
        apiKey: '',
        connectionStatus: 'disconnected',
        tokenMetrics: { totalInputTokens: 0, totalOutputTokens: 0, costIncurred: 0, monthlyLimit: 500000 },
        financials: { pricingModel: 'markup', baseCostPer1k: 0.0001, clientPricePer1k: 0.0003, totalRevenue: 0, profitMargin: 0 }
    });
    setPrompt('');
    setValidationError(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'connected': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'paused': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'disconnected': return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
      case 'error': case 'invalid': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      default: return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
    }
  };

  const addHybridRule = () => {
      setAgentForm(prev => {
          const rules = prev.hybridConfig?.rules || [];
          return {
              ...prev,
              hybridConfig: {
                  ...prev.hybridConfig!,
                  rules: [...rules, { id: `r${Date.now()}`, condition: 'complexity', operator: '>', value: 5, targetModel: 'gemini-3-pro-preview' }]
              }
          }
      });
  };

  const removeHybridRule = (id: string) => {
      setAgentForm(prev => ({
          ...prev,
          hybridConfig: {
              ...prev.hybridConfig!,
              rules: prev.hybridConfig!.rules.filter(r => r.id !== id)
          }
      }));
  };
  
  const toggleCapability = (capId: string) => {
    setAgentForm(prev => {
      const current = prev.capabilities || [];
      const updated = current.includes(capId) 
        ? current.filter(c => c !== capId)
        : [...current, capId];
      return { ...prev, capabilities: updated };
    });
  };

  const addPermission = () => {
    if (!newPermission.trim()) return;
    setAgentForm(prev => ({
      ...prev,
      permissions: [...(prev.permissions || []), newPermission.trim()]
    }));
    setNewPermission('');
  };

  const removePermission = (perm: string) => {
    setAgentForm(prev => ({
      ...prev,
      permissions: (prev.permissions || []).filter(p => p !== perm)
    }));
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-slide-up pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Cpu className="w-8 h-8 text-indigo-400" />
            AI Engine Builder
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Architect custom AI agents with granular RBAC permissions, real-time API integration, and revenue modeling.
          </p>
        </div>
        <button 
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-lg hover:shadow-indigo-500/25 font-medium"
        >
          <Plus className="w-4 h-4" />
          Create New Agent
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[600px]">
        {/* Left Column: Agent List */}
        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Deployed Agents</h2>
          <div className="space-y-3">
            {safeAgents.map((agent) => (
              <div 
                key={agent.id}
                onClick={() => handleSelectAgent(agent)}
                className={`group p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                  selectedAgentId === agent.id 
                    ? 'bg-indigo-600/10 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.15)]' 
                    : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'
                }`}
              >
                <div className="flex items-start gap-4 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-white/10 overflow-hidden shadow-inner">
                    <img src={agent.avatar} alt="bot" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h3 className={`font-bold truncate ${selectedAgentId === agent.id ? 'text-white' : 'text-slate-200'}`}>
                        {agent.name}
                      </h3>
                      <div className="flex gap-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${getStatusColor(agent.connectionStatus)}`}>
                            {agent.connectionStatus === 'connected' ? <Wifi className="w-3 h-3" /> : <Wifi className="w-3 h-3 opacity-50" />}
                        </span>
                        {agent.provider === 'hybrid' && <span className="text-[10px] px-2 py-0.5 rounded-full font-medium border border-purple-500/30 text-purple-400 bg-purple-500/10">HYBRID</span>}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{agent.role}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <Shield className="w-3 h-3 text-slate-600" />
                        <span className="text-[10px] text-slate-500 uppercase font-medium">{agent.accessLevel}</span>
                      </div>
                      <div className="text-[10px] text-emerald-400 font-mono">
                        ${agent.financials.totalRevenue.toFixed(2)} Rev
                      </div>
                    </div>
                  </div>
                </div>
                {selectedAgentId === agent.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent pointer-events-none" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Builder / Details */}
        <div className="lg:col-span-8">
          <div className="h-full glass-card rounded-2xl border border-white/5 shadow-2xl overflow-hidden flex flex-col relative">
            
            {/* Creating New Agent View */}
            {isCreating && (
              <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
                <div className="max-w-3xl mx-auto space-y-8">
                  {/* AI Generator Input */}
                  <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-6 relative group">
                    <div className="absolute -top-3 left-4 px-2 bg-[#131b2e] text-xs font-bold text-indigo-400 flex items-center gap-1">
                      <Wand2 className="w-3 h-3" />
                      AI Auto-Configurator
                    </div>
                    <div className="flex gap-4">
                      <div className="flex-1">
                        <label className="text-sm text-slate-400 mb-2 block">Describe the agent you want to build</label>
                        <textarea 
                          className="w-full bg-[#0f172a] border border-slate-700/50 rounded-xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none h-24 resize-none placeholder:text-slate-600 text-sm"
                          placeholder="e.g. A senior DevOps engineer agent that can monitor server logs, restart failed services, and alert the team on Slack with high priority..."
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end mt-4">
                      <button 
                        onClick={handleGenerateConfig}
                        disabled={isGenerating || !prompt}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-all shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isGenerating ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Zap className="w-4 h-4" />}
                        Generate Configuration
                      </button>
                    </div>
                  </div>

                  {/* Generated Form */}
                  <div className={`space-y-6 transition-all duration-500 ${agentForm.name ? 'opacity-100 translate-y-0' : 'opacity-50 blur-sm pointer-events-none translate-y-4'}`}>
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Agent Name</label>
                        <input 
                          type="text" 
                          value={agentForm.name || ''} 
                          onChange={(e) => setAgentForm({...agentForm, name: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Functional Role</label>
                        <input 
                          type="text" 
                          value={agentForm.role || ''} 
                          onChange={(e) => setAgentForm({...agentForm, role: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* Agent Modules & Capabilities */}
                    <div className="bg-white/5 border border-white/5 rounded-xl p-5">
                       <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                          <Box className="w-4 h-4 text-indigo-400" />
                          Agent Modules & Capabilities
                       </h3>
                       <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {CAPABILITIES_LIST.map(cap => (
                             <button
                                key={cap.id}
                                onClick={() => toggleCapability(cap.id)}
                                className={`
                                  flex items-center gap-3 p-3 rounded-xl border text-left transition-all
                                  ${agentForm.capabilities?.includes(cap.id) 
                                    ? 'bg-indigo-600/10 border-indigo-500/50 text-white' 
                                    : 'bg-[#0f172a] border-white/5 text-slate-400 hover:border-white/10'}
                                `}
                             >
                                <div className={`p-2 rounded-lg ${agentForm.capabilities?.includes(cap.id) ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/5 text-slate-500'}`}>
                                   <cap.icon className="w-4 h-4" />
                                </div>
                                <div>
                                   <p className="text-xs font-bold">{cap.id}</p>
                                   <p className="text-[10px] opacity-70 truncate max-w-[100px]">{cap.description}</p>
                                </div>
                             </button>
                          ))}
                       </div>
                    </div>

                    {/* RBAC & Security */}
                    <div className="bg-white/5 border border-white/5 rounded-xl p-5">
                       <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                          <Shield className="w-4 h-4 text-emerald-400" />
                          RBAC & Security Protocols
                       </h3>
                       <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Access Level</label>
                            <div className="grid grid-cols-3 gap-3">
                               {['admin', 'editor', 'viewer'].map(level => (
                                  <button
                                    key={level}
                                    onClick={() => setAgentForm({...agentForm, accessLevel: level as any})}
                                    className={`py-2 px-4 rounded-lg text-xs font-bold uppercase transition-all border ${
                                       agentForm.accessLevel === level 
                                       ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' 
                                       : 'bg-[#0f172a] border-white/5 text-slate-500 hover:border-white/10'
                                    }`}
                                  >
                                     {level}
                                  </button>
                               ))}
                            </div>
                          </div>

                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Permission Scopes</label>
                             <div className="flex gap-2 mb-3">
                                <div className="relative flex-1">
                                   <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                                   <input 
                                     type="text" 
                                     placeholder="e.g. read:database"
                                     value={newPermission}
                                     onChange={(e) => setNewPermission(e.target.value)}
                                     onKeyDown={(e) => e.key === 'Enter' && addPermission()}
                                     className="w-full bg-[#0f172a] border border-slate-700/50 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:border-indigo-500 outline-none"
                                   />
                                </div>
                                <button 
                                  onClick={addPermission}
                                  className="px-3 py-2 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 border border-indigo-500/30 rounded-lg text-xs font-bold"
                                >
                                  Add Scope
                                </button>
                             </div>
                             <div className="flex flex-wrap gap-2">
                                {agentForm.permissions?.map((perm, idx) => (
                                   <div key={idx} className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-md border border-white/10 text-[10px] text-slate-300">
                                      {perm}
                                      <button onClick={() => removePermission(perm)} className="hover:text-rose-400">
                                         <X className="w-3 h-3" />
                                      </button>
                                   </div>
                                ))}
                                {(!agentForm.permissions || agentForm.permissions.length === 0) && (
                                   <span className="text-[10px] text-slate-600 italic">No specific permissions defined.</span>
                                )}
                             </div>
                          </div>
                       </div>
                    </div>

                    {/* Model Intelligence Config */}
                    <div className="bg-white/5 border border-white/5 rounded-xl overflow-hidden">
                       <div className="px-5 py-4 border-b border-white/5 bg-[#0f172a] flex justify-between items-center">
                          <h3 className="text-sm font-bold text-white flex items-center gap-2">
                             <Layers className="w-4 h-4 text-indigo-400" /> Model Intelligence
                          </h3>
                          <div className="flex gap-1 bg-[#1e293b] p-1 rounded-lg">
                             {(['google', 'openai', 'anthropic', 'mistral', 'hybrid'] as ModelProvider[]).map(p => (
                                <button
                                  key={p}
                                  onClick={() => setAgentForm({...agentForm, provider: p})}
                                  className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${
                                      agentForm.provider === p 
                                      ? 'bg-indigo-600 text-white shadow-sm' 
                                      : 'text-slate-500 hover:text-white hover:bg-white/5'
                                  }`}
                                >
                                    {p}
                                </button>
                             ))}
                          </div>
                       </div>
                       
                       <div className="p-5 space-y-6">
                           {/* Hybrid Config */}
                           {agentForm.provider === 'hybrid' ? (
                               <div className="space-y-4 animate-fade-in">
                                  <div className="flex items-center gap-3 p-4 bg-purple-500/5 border border-purple-500/20 rounded-xl">
                                      <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                                          <GitMerge className="w-5 h-5" />
                                      </div>
                                      <div>
                                          <h4 className="text-sm font-bold text-white">Hybrid Router Engine</h4>
                                          <p className="text-xs text-slate-400">Dynamically route requests based on complexity and cost.</p>
                                      </div>
                                  </div>
                                  
                                  <div className="grid grid-cols-2 gap-4">
                                      <div>
                                          <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Default Model</label>
                                          <select 
                                              className="w-full bg-[#0f172a] border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 outline-none"
                                              value={agentForm.hybridConfig?.defaultModel}
                                              onChange={(e) => setAgentForm({...agentForm, hybridConfig: { ...agentForm.hybridConfig!, defaultModel: e.target.value }})}
                                          >
                                              <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                                              <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                                          </select>
                                      </div>
                                      <div>
                                          <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Fallback Model</label>
                                          <select 
                                              className="w-full bg-[#0f172a] border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 outline-none"
                                              value={agentForm.hybridConfig?.fallbackModel}
                                              onChange={(e) => setAgentForm({...agentForm, hybridConfig: { ...agentForm.hybridConfig!, fallbackModel: e.target.value }})}
                                          >
                                              <option value="gemini-2.5-flash-lite">Gemini Flash Lite</option>
                                              <option value="claude-3-haiku">Claude 3 Haiku</option>
                                          </select>
                                      </div>
                                  </div>

                                  <div>
                                      <div className="flex justify-between items-center mb-2">
                                          <label className="text-xs font-bold text-slate-500 uppercase">Routing Logic Rules</label>
                                          <button onClick={addHybridRule} className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1">
                                              <Plus className="w-3 h-3" /> Add Rule
                                          </button>
                                      </div>
                                      <div className="space-y-2">
                                          {agentForm.hybridConfig?.rules.map((rule, idx) => (
                                              <div key={rule.id} className="flex gap-2 items-center bg-[#0f172a] p-2 rounded-lg border border-white/5">
                                                  <span className="text-xs text-slate-400 font-mono">IF</span>
                                                  <select className="bg-transparent text-xs text-white border-b border-slate-700 outline-none">
                                                      <option value="complexity">Complexity Score</option>
                                                      <option value="token_count">Token Count</option>
                                                  </select>
                                                  <select className="bg-transparent text-xs text-emerald-400 border-b border-slate-700 outline-none">
                                                      <option value=">">&gt;</option>
                                                      <option value="<">&lt;</option>
                                                  </select>
                                                  <input type="number" defaultValue={5} className="w-12 bg-transparent text-xs text-white border-b border-slate-700 text-center" />
                                                  <span className="text-xs text-slate-400 font-mono">USE</span>
                                                  <select className="bg-transparent text-xs text-indigo-400 border-b border-slate-700 outline-none flex-1">
                                                      <option value="gemini-3-pro-preview">Gemini 3.0 Pro</option>
                                                      <option value="gpt-4o">GPT-4o</option>
                                                      <option value="claude-3-opus">Claude 3 Opus</option>
                                                  </select>
                                                  <button onClick={() => removeHybridRule(rule.id)} className="text-rose-400 hover:text-rose-300 ml-2">
                                                      <X className="w-3 h-3" />
                                                  </button>
                                              </div>
                                          ))}
                                          {(!agentForm.hybridConfig?.rules || agentForm.hybridConfig.rules.length === 0) && (
                                              <div className="text-center p-4 border border-dashed border-white/10 rounded-lg text-xs text-slate-500 italic">
                                                  No routing rules defined. Default model will be used.
                                              </div>
                                          )}
                                      </div>
                                  </div>
                               </div>
                           ) : (
                               <div className="animate-fade-in">
                                  <label className="block text-xs font-bold text-slate-500 uppercase mb-3">Select Model Version</label>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      {MODEL_TEMPLATES[agentForm.provider as keyof typeof MODEL_TEMPLATES]?.map(model => (
                                          <div 
                                            key={model.id}
                                            onClick={() => setAgentForm({...agentForm, modelId: model.id})}
                                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                                                agentForm.modelId === model.id 
                                                ? 'bg-indigo-600/10 border-indigo-500 text-white' 
                                                : 'bg-[#0f172a] border-white/5 text-slate-400 hover:border-white/20'
                                            }`}
                                          >
                                              <div className="flex justify-between items-center mb-1">
                                                  <span className="font-bold text-sm">{model.name}</span>
                                                  {agentForm.modelId === model.id && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                                              </div>
                                              <p className="text-[10px] opacity-70">{model.desc}</p>
                                          </div>
                                      ))}
                                  </div>
                               </div>
                           )}

                           <div className="mt-4 pt-4 border-t border-white/5">
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">API Key</label>
                              <div className="flex flex-col gap-2">
                                <div className="flex gap-2">
                                  <div className="relative flex-1">
                                      <input 
                                        type={showApiKey ? "text" : "password"}
                                        value={agentForm.apiKey || ''}
                                        onChange={(e) => {
                                          setAgentForm({...agentForm, apiKey: e.target.value});
                                          setValidationError(null);
                                        }}
                                        placeholder={agentForm.provider === 'openai' ? 'e.g. sk-...' : 'Enter your API Secret Key'}
                                        className={`w-full bg-[#0f172a] border rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none transition-all ${
                                          validationError 
                                            ? 'border-rose-500/50 focus:border-rose-500' 
                                            : 'border-slate-700/50 focus:border-indigo-500'
                                        }`}
                                      />
                                      <button
                                          type="button"
                                          onClick={() => setShowApiKey(!showApiKey)}
                                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                      >
                                          {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                      </button>
                                  </div>
                                  <button 
                                    onClick={handleValidateKey}
                                    disabled={isValidatingKey || !agentForm.apiKey}
                                    className="px-4 py-2 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 border border-indigo-500/30 rounded-xl transition-colors disabled:opacity-50"
                                  >
                                    {isValidatingKey ? <RefreshCcw className="w-4 h-4 animate-spin" /> : 'Test'}
                                  </button>
                                </div>
                                
                                {validationError && (
                                  <div className="flex items-center gap-2 text-rose-400 text-xs mt-1 animate-fade-in">
                                    <AlertCircle className="w-3 h-3" />
                                    <span>{validationError}</span>
                                  </div>
                                )}
                              </div>
                           </div>
                       </div>
                    </div>
                    
                    {/* Financial Config */}
                    <div className="bg-white/5 border border-white/5 rounded-xl p-5 space-y-4">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-emerald-400" />
                        Revenue Model
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                            Pricing Strategy
                            <FormTooltip text="How you charge clients for this agent's usage." />
                          </label>
                          <select 
                            value={agentForm.financials?.pricingModel}
                            onChange={(e) => updateFinancials('pricingModel', e.target.value)}
                            className="w-full bg-[#0f172a] border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:border-indigo-500 outline-none"
                          >
                            <option value="markup">Token Markup</option>
                            <option value="subscription">Monthly Sub</option>
                            <option value="tiered">Tiered Rate</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Base Cost / 1k</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
                            <input 
                              type="number"
                              step="0.0001"
                              value={agentForm.financials?.baseCostPer1k}
                              onChange={(e) => updateFinancials('baseCostPer1k', e.target.value)}
                              className="w-full bg-[#0f172a] border border-slate-700/50 rounded-xl pl-6 pr-3 py-2.5 text-sm text-white focus:border-indigo-500 outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Client Price / 1k</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
                            <input 
                              type="number"
                              step="0.0001"
                              value={agentForm.financials?.clientPricePer1k}
                              onChange={(e) => updateFinancials('clientPricePer1k', e.target.value)}
                              className="w-full bg-[#0f172a] border border-slate-700/50 rounded-xl pl-6 pr-3 py-2.5 text-sm text-white focus:border-indigo-500 outline-none"
                            />
                          </div>
                        </div>

                         <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Est. Margin</label>
                          <div className="flex items-center gap-3">
                             <div className="flex-1 px-3 py-2.5 text-sm font-mono text-emerald-400 bg-[#0f172a] border border-slate-700/50 rounded-xl flex justify-between items-center">
                               <span>{agentForm.financials?.profitMargin ? agentForm.financials.profitMargin.toFixed(0) : 0}%</span>
                               <span className="text-[10px] text-slate-500">PROFIT</span>
                             </div>
                             {agentForm.financials?.totalRevenue !== undefined && agentForm.financials.totalRevenue > 0 && (
                                <div className="flex-1 px-3 py-2.5 text-sm font-mono text-white bg-[#0f172a] border border-slate-700/50 rounded-xl flex justify-between items-center">
                                   <span>${agentForm.financials.totalRevenue.toFixed(2)}</span>
                                   <span className="text-[10px] text-slate-500">REV</span>
                                </div>
                             )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">System Instruction</label>
                      <div className="bg-[#020617] rounded-xl border border-white/10 p-1">
                        <textarea 
                          value={agentForm.systemInstruction || ''}
                          onChange={(e) => setAgentForm({...agentForm, systemInstruction: e.target.value})}
                          className="w-full bg-transparent border-none text-slate-300 text-sm font-mono p-4 min-h-[150px] outline-none resize-y"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                      <button 
                        onClick={() => setIsCreating(false)}
                        className="px-6 py-2.5 text-slate-400 hover:text-white font-medium transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleSaveAgent}
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg hover:shadow-emerald-500/25 font-bold transition-all flex items-center gap-2"
                      >
                        <Server className="w-4 h-4" />
                        Deploy Agent
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Viewing Existing Agent */}
            {!isCreating && currentAgent && (
              <div className="flex flex-col h-full animate-fade-in">
                {/* Agent Header */}
                <div className="p-8 border-b border-white/5 bg-gradient-to-r from-white/5 to-transparent relative overflow-hidden flex-shrink-0">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                  <div className="relative z-10 flex items-start gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-slate-900 border border-white/10 shadow-2xl p-1 flex-shrink-0">
                      <img src={currentAgent.avatar} alt="avatar" className="w-full h-full object-cover rounded-xl" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-2xl font-bold text-white tracking-tight truncate">{currentAgent.name}</h2>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${getStatusColor(currentAgent.status)}`}>
                          {currentAgent.status}
                        </span>
                      </div>
                      <p className="text-slate-400 font-medium mb-4 truncate">{currentAgent.description}</p>
                      
                      {/* Tab Navigation */}
                      <div className="flex gap-4 border-b border-white/5">
                        {[
                          { id: 'overview', label: 'Overview', icon: Activity },
                          { id: 'config', label: 'Configuration', icon: Settings },
                          { id: 'financials', label: 'Financials', icon: DollarSign },
                        ].map(tab => (
                          <button
                            key={tab.id}
                            onClick={() => setViewTab(tab.id as any)}
                            className={`pb-3 px-1 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
                              viewTab === tab.id 
                                ? 'text-white border-indigo-500' 
                                : 'text-slate-500 border-transparent hover:text-slate-300'
                            }`}
                          >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tab Content */}
                <div className="flex-1 p-8 overflow-y-auto custom-scrollbar bg-[#020617]/30">
                  {viewTab === 'overview' && (
                    <div className="space-y-6 animate-fade-in">
                      <div className="grid grid-cols-3 gap-6">
                         <div className="bg-white/5 border border-white/5 rounded-2xl p-5">
                            <h3 className="text-slate-500 text-xs font-bold uppercase mb-2">Monthly Tokens</h3>
                            <div className="flex items-end justify-between">
                              <span className="text-2xl font-bold text-white">{(currentAgent.tokenMetrics.totalInputTokens + currentAgent.tokenMetrics.totalOutputTokens).toLocaleString()}</span>
                              <span className="text-xs text-slate-400 mb-1">/ {currentAgent.tokenMetrics.monthlyLimit.toLocaleString()}</span>
                            </div>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                              <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${((currentAgent.tokenMetrics.totalInputTokens + currentAgent.tokenMetrics.totalOutputTokens)/currentAgent.tokenMetrics.monthlyLimit)*100}%` }}></div>
                            </div>
                         </div>
                         <div className="bg-white/5 border border-white/5 rounded-2xl p-5">
                            <h3 className="text-slate-500 text-xs font-bold uppercase mb-2">API Latency</h3>
                            <div className="flex items-end gap-2">
                              <span className="text-2xl font-bold text-white">245</span>
                              <span className="text-sm text-slate-400 mb-1">ms</span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-3 text-emerald-400 text-xs">
                              <Check className="w-3 h-3" /> Optimal
                            </div>
                         </div>
                         <div className="bg-white/5 border border-white/5 rounded-2xl p-5">
                            <h3 className="text-slate-500 text-xs font-bold uppercase mb-2">Total Revenue</h3>
                            <div className="flex items-end gap-2">
                              <span className="text-2xl font-bold text-emerald-400">${currentAgent.financials.totalRevenue.toFixed(2)}</span>
                            </div>
                            <div className="text-xs text-slate-500 mt-3">
                              Margin: <span className="text-white">{(currentAgent.financials.profitMargin).toFixed(0)}%</span>
                            </div>
                         </div>
                      </div>

                      {/* Charts */}
                      <div className="glass-card rounded-2xl p-6 border border-white/5">
                        <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-indigo-400" />
                          Token Consumption (24h)
                        </h3>
                        <div className="h-[250px] w-full">
                           <ResponsiveContainer width="100%" height="100%">
                             <AreaChart data={mockUsageData}>
                               <defs>
                                 <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                                   <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                   <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                 </linearGradient>
                               </defs>
                               <XAxis dataKey="time" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} />
                               <Tooltip 
                                 contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                 itemStyle={{ color: '#fff' }}
                               />
                               <Area type="monotone" dataKey="tokens" stroke="#6366f1" fillOpacity={1} fill="url(#colorTokens)" />
                             </AreaChart>
                           </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  )}

                  {viewTab === 'config' && (
                    <div className="space-y-6 animate-fade-in">
                       <div className="bg-white/5 border border-white/5 rounded-2xl p-6">
                         <div className="flex justify-between items-center mb-6">
                           <h3 className="font-bold text-white">Connection Settings</h3>
                           <button 
                             onClick={() => {
                               setAgentForm(currentAgent);
                               setIsCreating(true);
                             }}
                             className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                           >
                             Edit Configuration
                           </button>
                         </div>
                         <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-[#0f172a] rounded-xl border border-white/5">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-500/10 rounded-lg">
                                  {currentAgent.provider === 'hybrid' ? <GitMerge className="w-5 h-5 text-purple-400" /> : <Server className="w-5 h-5 text-indigo-400" />}
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-white flex items-center gap-2">
                                     {currentAgent.provider === 'hybrid' ? 'Hybrid Router' : 'Model Provider'}
                                     <span className="text-[10px] bg-white/5 border border-white/10 px-2 rounded uppercase text-slate-400">{currentAgent.provider}</span>
                                  </p>
                                  <p className="text-xs text-slate-500">{currentAgent.modelId}</p>
                                </div>
                              </div>
                            </div>

                            {currentAgent.provider === 'hybrid' && currentAgent.hybridConfig && (
                                <div className="p-4 bg-[#0f172a] rounded-xl border border-white/5">
                                    <h5 className="text-xs font-bold text-slate-500 uppercase mb-3">Routing Rules</h5>
                                    <div className="space-y-2">
                                        {currentAgent.hybridConfig.rules.map((rule, idx) => (
                                            <div key={idx} className="flex gap-2 text-xs font-mono text-slate-400">
                                                <span className="text-purple-400">IF</span> {rule.condition} {rule.operator} {rule.value} <span className="text-purple-400">THEN</span> {rule.targetModel}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center justify-between p-4 bg-[#0f172a] rounded-xl border border-white/5">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-500/10 rounded-lg">
                                  <Key className="w-5 h-5 text-purple-400" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-white">API Key</p>
                                  <p className="text-xs text-slate-500">
                                    {currentAgent.apiKey ? '••••••••••••••••' : 'Using System Default'}
                                  </p>
                                </div>
                              </div>
                              <span className={`text-xs px-3 py-1 rounded-full border ${getStatusColor(currentAgent.connectionStatus)} capitalize`}>
                                {currentAgent.connectionStatus}
                              </span>
                            </div>
                         </div>
                       </div>
                       
                       {/* Capabilities Read-Only View */}
                       <div className="bg-white/5 border border-white/5 rounded-2xl p-6">
                          <h3 className="font-bold text-white mb-4">Enabled Capabilities</h3>
                          <div className="flex flex-wrap gap-2">
                             {currentAgent.capabilities?.map((capId) => {
                                const cap = CAPABILITIES_LIST.find(c => c.id === capId);
                                const Icon = cap?.icon || Box;
                                return (
                                   <div key={capId} className="flex items-center gap-2 px-3 py-2 bg-[#0f172a] rounded-lg border border-white/5">
                                      <Icon className="w-3 h-3 text-indigo-400" />
                                      <span className="text-xs font-medium text-slate-300">{capId}</span>
                                   </div>
                                )
                             })}
                             {(!currentAgent.capabilities || currentAgent.capabilities.length === 0) && (
                                <span className="text-slate-500 text-xs italic">No capabilities enabled.</span>
                             )}
                          </div>
                       </div>
                       
                       {/* Permissions Read-Only View */}
                       <div className="bg-white/5 border border-white/5 rounded-2xl p-6">
                          <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                             RBAC Configuration
                             <span className="text-[10px] bg-slate-700 px-2 py-0.5 rounded text-white uppercase">{currentAgent.accessLevel}</span>
                          </h3>
                          <div className="flex flex-wrap gap-2">
                             {currentAgent.permissions?.map((perm, idx) => (
                                <div key={idx} className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 rounded border border-emerald-500/20 text-[10px] text-emerald-400 font-mono">
                                   {perm}
                                </div>
                             ))}
                             {(!currentAgent.permissions || currentAgent.permissions.length === 0) && (
                                <span className="text-slate-500 text-xs italic">No specific permissions defined.</span>
                             )}
                          </div>
                       </div>

                       <div className="bg-white/5 border border-white/5 rounded-2xl p-6">
                         <h3 className="font-bold text-white mb-4">System Instructions</h3>
                         <div className="bg-[#0f172a] rounded-xl p-4 border border-white/5 text-sm font-mono text-slate-400 leading-relaxed h-[300px] overflow-y-auto custom-scrollbar">
                           {currentAgent.systemInstruction}
                         </div>
                       </div>
                    </div>
                  )}

                  {viewTab === 'financials' && (
                    <div className="space-y-6 animate-fade-in">
                       <div className="grid grid-cols-2 gap-6">
                         <div className="bg-white/5 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                              <DollarSign className="w-8 h-8 text-emerald-400" />
                            </div>
                            <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">Net Profit</p>
                            <h3 className="text-4xl font-bold text-white">${(currentAgent.financials.totalRevenue - currentAgent.tokenMetrics.costIncurred).toFixed(2)}</h3>
                            <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                              <Activity className="w-3 h-3" /> +12% this month
                            </p>
                         </div>
                         
                         <div className="space-y-4">
                            <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex justify-between items-center">
                              <div>
                                <p className="text-xs text-slate-500 font-bold uppercase">Pricing Model</p>
                                <p className="text-white font-medium capitalize">{currentAgent.financials.pricingModel}</p>
                              </div>
                              <Settings className="w-4 h-4 text-slate-500" />
                            </div>
                            <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex justify-between items-center">
                              <div>
                                <p className="text-xs text-slate-500 font-bold uppercase">Client Rate</p>
                                <p className="text-white font-medium">${currentAgent.financials.clientPricePer1k} / 1k tokens</p>
                              </div>
                              <div className="text-emerald-400 font-mono text-xs">+{currentAgent.financials.profitMargin.toFixed(0)}%</div>
                            </div>
                            <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex justify-between items-center">
                              <div>
                                <p className="text-xs text-slate-500 font-bold uppercase">API Cost</p>
                                <p className="text-white font-medium">${currentAgent.tokenMetrics.costIncurred.toFixed(2)}</p>
                              </div>
                              <div className="text-rose-400 font-mono text-xs">Expense</div>
                            </div>
                         </div>
                       </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {!isCreating && !selectedAgentId && (
               <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4">
                    <Cpu className="w-10 h-10 opacity-50" />
                  </div>
                  <p>Select an agent to view details or create a new one.</p>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default AiEngineBuilder;