import React, { useState, useEffect, useMemo } from 'react';
import { 
  Banknote, 
  CreditCard, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Key, 
  Shield, 
  RefreshCw, 
  Plus, 
  Download, 
  DollarSign, 
  Lock, 
  Copy, 
  Check, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  PieChart, 
  BarChart, 
  Layers,
  ChevronRight,
  Zap
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart as ReBarChart, Bar, CartesianGrid } from 'recharts';
import { Wallet, Transaction, ApiKeyDefinition, SubscriptionPlan, RevenueBillingProps } from '../types';
import { storageService } from '../services/storageService';
import { useNotification } from '../context/NotificationContext';

const RevenueBilling: React.FC<RevenueBillingProps> = () => {
  const { showNotification } = useNotification();
  const [activeTab, setActiveTab] = useState<'overview' | 'wallet' | 'api-keys' | 'plans' | 'costing'>('overview');
  const [wallet, setWallet] = useState<Wallet>({ balance: 0, currency: 'USD', transactions: [] });
  const [apiKeys, setApiKeys] = useState<ApiKeyDefinition[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Load Data
  useEffect(() => {
    setWallet(storageService.loadWallet());
    setApiKeys(storageService.loadApiKeys());
    setPlans(storageService.loadPlans());
  }, []);

  const totalRevenue = wallet.transactions
    .filter(t => t.type === 'credit' && t.category !== 'deposit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalCost = wallet.transactions
    .filter(t => t.type === 'debit' && t.category !== 'withdrawal')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalRevenue - totalCost;

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const createApiKey = () => {
    const newKey: ApiKeyDefinition = {
      id: `k${Date.now()}`,
      name: `New Key ${apiKeys.length + 1}`,
      prefix: `sk-${Math.random().toString(36).substring(7)}`,
      status: 'active',
      rateLimit: { requestsPerMinute: 60, tokensPerMinute: 50000 },
      usage: { totalRequests: 0, totalTokens: 0, cost: 0 },
      createdAt: new Date().toISOString(),
      scope: 'external'
    };
    const updatedKeys = [...apiKeys, newKey];
    setApiKeys(updatedKeys);
    storageService.saveApiKeys(updatedKeys);
    showNotification('New API Key generated successfully.', 'success');
  };

  const handleTopUp = () => {
    const amount = 500;
    const newTx: Transaction = {
      id: `tx${Date.now()}`,
      type: 'credit',
      category: 'deposit',
      amount: amount,
      currency: 'USD',
      status: 'completed',
      date: new Date().toISOString(),
      description: 'Manual Wallet Top-up'
    };
    const updatedWallet = {
      ...wallet,
      balance: wallet.balance + amount,
      transactions: [newTx, ...wallet.transactions]
    };
    setWallet(updatedWallet);
    storageService.saveWallet(updatedWallet);
    showNotification(`Added $${amount}.00 to wallet.`, 'success');
  };

  const chartData = [
    { name: 'Mon', revenue: 400, cost: 240 },
    { name: 'Tue', revenue: 300, cost: 139 },
    { name: 'Wed', revenue: 200, cost: 980 },
    { name: 'Thu', revenue: 278, cost: 390 },
    { name: 'Fri', revenue: 189, cost: 480 },
    { name: 'Sat', revenue: 239, cost: 380 },
    { name: 'Sun', revenue: 349, cost: 430 },
  ];

  return (
    <div className="h-full flex flex-col gap-6 animate-slide-up pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Banknote className="w-8 h-8 text-indigo-400" />
            Revenue & Billing System
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Centralized financial command center for API monetization, subscription management, and wallet operations.
          </p>
        </div>
        <div className="flex bg-[#0f172a] p-1 rounded-xl border border-white/10 shadow-inner">
          {['overview', 'wallet', 'api-keys', 'plans'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all capitalize ${
                activeTab === tab 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-[500px]">
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Total Revenue', value: totalRevenue, icon: Banknote, color: 'text-indigo-400', sub: '+12.5% this month', subColor: 'text-emerald-400' },
                { label: 'API Costs', value: totalCost, icon: Activity, color: 'text-rose-400', sub: 'To providers', subColor: 'text-slate-400' },
                { label: 'Net Profit', value: netProfit, icon: TrendingUp, color: 'text-emerald-400', sub: `${((netProfit / (totalRevenue || 1)) * 100).toFixed(1)}% Margin`, subColor: 'text-slate-400' },
                { label: 'Active Keys', value: apiKeys.filter(k => k.status === 'active').length, icon: Key, color: 'text-amber-400', sub: ' Across subscribers', subColor: 'text-slate-400', isCount: true }
              ].map((kpi, idx) => (
                <div key={idx} className="glass-card p-6 rounded-2xl border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <kpi.icon className={`w-12 h-12 ${kpi.color}`} />
                  </div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{kpi.label}</p>
                  <h3 className="text-3xl font-bold text-white">
                    {kpi.isCount ? kpi.value : `$${kpi.value.toFixed(2)}`}
                  </h3>
                  <p className={`text-xs mt-2 flex items-center gap-1 ${kpi.subColor}`}>
                    {kpi.label === 'Total Revenue' && <ArrowUpRight className="w-3 h-3" />}
                    {kpi.sub}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* P&L Chart */}
              <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/5">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <BarChart className="w-5 h-5 text-indigo-400" />
                  Revenue vs Cost (7 Days)
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.2} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                      <Area type="monotone" dataKey="cost" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorCost)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Wallet Mini View */}
              <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col relative overflow-hidden bg-gradient-to-br from-indigo-900/40 to-[#0f172a]">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                 <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Central Wallet</h3>
                 
                 <div className="flex-1 flex flex-col justify-center items-center text-center">
                    <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4 border border-white/10 shadow-inner">
                       <DollarSign className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-4xl font-bold text-white mb-1 glow-text">${wallet.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h2>
                    <p className="text-xs text-indigo-300">Available Balance</p>
                 </div>

                 <div className="mt-6 flex gap-3">
                    <button onClick={handleTopUp} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg hover:shadow-indigo-500/25">
                       Top Up
                    </button>
                    <button onClick={() => setActiveTab('wallet')} className="flex-1 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all border border-white/10">
                       View History
                    </button>
                 </div>
              </div>
            </div>
          </div>
        )}

        {/* WALLET TAB */}
        {activeTab === 'wallet' && (
          <div className="space-y-6 animate-fade-in">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Visual Card Widget */}
                <div className="md:col-span-1">
                   <div className="h-56 rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] border border-white/10 p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden transform transition-all hover:scale-[1.02] group">
                      {/* Card Shine Effect */}
                      <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
                      <div className="absolute -inset-full top-0 block h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-10 group-hover:animate-shine" />
                      
                      <div className="flex justify-between items-start z-10">
                         <div className="w-12 h-9 bg-gradient-to-r from-amber-200 to-yellow-400 rounded-md shadow-lg border border-yellow-500/30 flex items-center justify-center">
                            <div className="w-8 h-6 border border-black/10 rounded-[2px]" />
                         </div>
                         <CreditCard className="w-6 h-6 text-white/50" />
                      </div>
                      <div className="z-10">
                         <p className="text-slate-400 font-mono text-[10px] uppercase tracking-widest mb-1">Current Balance</p>
                         <h2 className="text-3xl font-bold text-white tracking-widest font-mono text-shadow">${wallet.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h2>
                      </div>
                      <div className="flex justify-between items-end z-10">
                         <div>
                            <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-0.5">Account Holder</p>
                            <p className="text-sm font-bold text-white tracking-wide">SAR INDUSTRIES</p>
                         </div>
                         <p className="text-xs text-slate-400 font-mono">•••• 4242</p>
                      </div>
                   </div>
                   
                   <div className="mt-6 flex flex-col gap-3">
                      <button onClick={handleTopUp} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg flex items-center justify-center gap-2 hover:shadow-emerald-500/20">
                         <Plus className="w-4 h-4" /> Add Funds
                      </button>
                      <button className="w-full py-3 bg-[#0f172a] border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2">
                         <Download className="w-4 h-4" /> Withdraw Earnings
                      </button>
                   </div>
                </div>

                {/* Transactions Table Widget */}
                <div className="md:col-span-2 glass-card rounded-2xl border border-white/5 overflow-hidden flex flex-col h-[500px]">
                   <div className="p-5 border-b border-white/5 bg-[#0f172a]/50 backdrop-blur-md flex justify-between items-center sticky top-0 z-10">
                      <h3 className="font-bold text-white flex items-center gap-2">
                        <Activity className="w-4 h-4 text-indigo-400" />
                        Transaction History
                      </h3>
                      <button className="text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 px-3 py-1.5 rounded-lg bg-indigo-500/5 hover:bg-indigo-500/10 transition-colors">Export CSV</button>
                   </div>
                   <div className="flex-1 overflow-y-auto custom-scrollbar">
                      <table className="w-full text-left border-collapse">
                         <thead className="text-xs text-slate-500 uppercase bg-[#020617]/50 sticky top-0 backdrop-blur-md z-10 border-b border-white/5">
                            <tr>
                               <th className="px-6 py-4 font-semibold tracking-wider">Type</th>
                               <th className="px-6 py-4 font-semibold tracking-wider">Description</th>
                               <th className="px-6 py-4 font-semibold tracking-wider">Date</th>
                               <th className="px-6 py-4 text-right font-semibold tracking-wider">Amount</th>
                               <th className="px-6 py-4 text-right font-semibold tracking-wider">Status</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-white/5 text-sm">
                            {wallet.transactions.map((tx) => (
                               <tr key={tx.id} className="hover:bg-white/5 transition-colors group">
                                  <td className="px-6 py-4">
                                     <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                                        tx.type === 'credit' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                     }`}>
                                        {tx.type === 'credit' ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                                     </div>
                                  </td>
                                  <td className="px-6 py-4">
                                     <p className="text-white font-medium group-hover:text-indigo-200 transition-colors">{tx.description}</p>
                                     <p className="text-[10px] text-slate-500 capitalize tracking-wide">{tx.category.replace('_', ' ')}</p>
                                  </td>
                                  <td className="px-6 py-4 text-slate-400 text-xs font-mono">
                                     {new Date(tx.date).toLocaleDateString()}
                                  </td>
                                  <td className={`px-6 py-4 text-right font-mono font-bold ${tx.type === 'credit' ? 'text-emerald-400' : 'text-slate-300'}`}>
                                     {tx.type === 'credit' ? '+' : '-'}${tx.amount.toFixed(2)}
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                     <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase border ${
                                        tx.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                        tx.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                        'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                     }`}>
                                        {tx.status}
                                     </span>
                                  </td>
                               </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                </div>
             </div>
          </div>
        )}

        {/* API KEYS TAB */}
        {activeTab === 'api-keys' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center bg-[#0f172a] p-4 rounded-xl border border-white/5">
                <div>
                   <h3 className="text-lg font-bold text-white">API Keys</h3>
                   <p className="text-xs text-slate-400">Manage access tokens for your agents and external integrations.</p>
                </div>
                <button onClick={createApiKey} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-bold shadow-lg flex items-center gap-2">
                   <Plus className="w-4 h-4" /> Generate New Key
                </button>
             </div>

             <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
                <table className="w-full text-left">
                   <thead className="text-xs text-slate-500 uppercase bg-[#020617]/50 border-b border-white/5">
                      <tr>
                         <th className="px-6 py-4">Key Name</th>
                         <th className="px-6 py-4">Token Prefix</th>
                         <th className="px-6 py-4">Rate Limits</th>
                         <th className="px-6 py-4">Usage (All Time)</th>
                         <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5 text-sm">
                      {apiKeys.map((key) => (
                         <tr key={key.id} className="hover:bg-white/5 transition-colors group">
                            <td className="px-6 py-4">
                               <div className="flex items-center gap-3">
                                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                     <Key className="w-4 h-4" />
                                  </div>
                                  <div>
                                     <p className="font-bold text-white">{key.name}</p>
                                     <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{key.scope}</p>
                                  </div>
                               </div>
                            </td>
                            <td className="px-6 py-4 font-mono text-slate-300">
                               <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-lg border border-white/5 w-fit group-hover:border-white/10 transition-colors">
                                  <span className="text-xs">{key.prefix}••••••••</span>
                                  <button onClick={() => handleCopyKey(key.prefix)} className="text-slate-500 hover:text-white transition-colors">
                                     {copiedKey === key.prefix ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                  </button>
                               </div>
                            </td>
                            <td className="px-6 py-4">
                               <div className="space-y-1.5">
                                  <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                                     <span>Req/min</span>
                                     <span className="text-slate-300">{key.rateLimit.requestsPerMinute}</span>
                                  </div>
                                  <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                     <div className="h-full bg-emerald-500 rounded-full" style={{ width: '40%' }}></div>
                                  </div>
                               </div>
                            </td>
                            <td className="px-6 py-4">
                               <p className="text-white font-mono text-xs">{key.usage.totalTokens.toLocaleString()} <span className="text-slate-500">tok</span></p>
                               <p className="text-[10px] text-slate-500 mt-0.5">${key.usage.cost.toFixed(2)} cost</p>
                            </td>
                            <td className="px-6 py-4 text-right">
                               <button className="text-xs font-bold text-rose-400 hover:text-rose-300 border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 rounded-lg transition-colors hover:bg-rose-500/20">
                                  Revoke
                               </button>
                            </td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {/* PLANS TAB */}
        {activeTab === 'plans' && (
          <div className="space-y-6 animate-fade-in">
             <div className="text-center mb-10">
                <h3 className="text-3xl font-bold text-white mb-2">Subscription Tiers</h3>
                <p className="text-slate-400 text-sm">Define how you charge your clients for AI access.</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
                {plans.map((plan) => (
                   <div key={plan.id} className={`glass-card rounded-2xl p-1 relative overflow-hidden group transition-all hover:-translate-y-2 duration-300 ${plan.name === 'Professional' ? 'ring-2 ring-indigo-500/50 shadow-indigo-900/20 shadow-2xl' : 'border border-white/5'}`}>
                      {plan.name === 'Professional' && (
                         <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl shadow-lg z-10">MOST POPULAR</div>
                      )}
                      
                      <div className="bg-[#0f172a] rounded-xl p-6 h-full flex flex-col relative overflow-hidden">
                         {/* Background Gradient */}
                         <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${
                            plan.name === 'Starter' ? 'from-slate-500 to-slate-400' :
                            plan.name === 'Professional' ? 'from-indigo-500 to-purple-500' :
                            'from-amber-400 to-orange-500'
                         }`} />
                         
                         <h4 className="text-lg font-bold text-white mb-2 mt-2">{plan.name}</h4>
                         <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-4xl font-bold text-white">${plan.price}</span>
                            <span className="text-slate-500 text-sm">/{plan.interval}</span>
                         </div>
                         
                         <div className="space-y-4 mb-8 flex-1">
                            <div className="flex items-center gap-3 text-sm text-slate-300 bg-white/5 p-2 rounded-lg border border-white/5">
                               <Zap className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                               <span className="font-medium text-white">{(plan.tokenAllowance / 1000).toFixed(0)}k <span className="text-slate-400 font-normal">Tokens / mo</span></span>
                            </div>
                            {plan.features.map((feature, idx) => (
                               <div key={idx} className="flex items-start gap-3 text-sm text-slate-400">
                                  <Check className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                                  <span className="leading-tight">{feature}</span>
                               </div>
                            ))}
                         </div>

                         <div className="pt-6 border-t border-white/5">
                            <div className="flex justify-between items-center text-xs mb-4">
                               <span className="text-slate-500 uppercase font-bold tracking-wider">Subscribers</span>
                               <span className="text-white font-mono bg-white/10 px-2 py-0.5 rounded text-[10px]">{plan.activeSubscribers}</span>
                            </div>
                            <button className={`w-full py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 group-hover:shadow-lg ${
                               plan.name === 'Professional' 
                               ? 'bg-indigo-600 hover:bg-indigo-500 text-white' 
                               : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
                            }`}>
                               Edit Plan <ChevronRight className="w-4 h-4" />
                            </button>
                         </div>
                      </div>
                   </div>
                ))}
             </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default RevenueBilling;