import React, { useState, useEffect, useMemo, memo } from 'react';
import { TrendingUp, Users, DollarSign, MousePointer2, ArrowUpRight, ArrowDownRight, Activity, Clock, MoreHorizontal, Download, FileText, Image as ImageIcon, Cpu, Link as LinkIcon, Zap, Globe, MessageSquare, PieChart, BarChart3, Layers, Target, Bell, Server } from 'lucide-react';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, RadialBarChart, RadialBar, Legend, PieChart as RePieChart, Pie, Cell } from 'recharts';
import { KPI, DashboardProps } from '../types';

const revenueData = [
  { name: 'Mon', revenue: 4000, cost: 2400, profit: 1600, margin: 40 },
  { name: 'Tue', revenue: 3000, cost: 1398, profit: 1602, margin: 53 },
  { name: 'Wed', revenue: 5000, cost: 2800, profit: 2200, margin: 44 },
  { name: 'Thu', revenue: 2780, cost: 1908, profit: 872, margin: 31 },
  { name: 'Fri', revenue: 6890, cost: 3800, profit: 3090, margin: 45 },
  { name: 'Sat', revenue: 4390, cost: 2800, profit: 1590, margin: 36 },
  { name: 'Sun', revenue: 5490, cost: 3300, profit: 2190, margin: 40 },
];

const trafficSourceData = [
  { name: 'Direct', value: 35, fill: '#6366f1' },
  { name: 'Social', value: 25, fill: '#8b5cf6' },
  { name: 'Organic', value: 20, fill: '#10b981' },
  { name: 'Referral', value: 10, fill: '#f43f5e' },
  { name: 'Ads', value: 10, fill: '#06b6d4' },
];

const systemHealthData = [
  { name: 'API Limit', uv: 85, fill: '#f43f5e' },
  { name: 'Storage', uv: 45, fill: '#fbbf24' },
  { name: 'CPU Load', uv: 25, fill: '#10b981' },
];

const recentActivities = [
  { id: 1, action: "AI Strategy Generated", target: "Q4 Marketing Plan", time: "2m ago", type: "ai", icon: Zap },
  { id: 2, action: "New Integration", target: "Meta Ads Manager", time: "15m ago", type: "system", icon: LinkIcon },
  { id: 3, action: "Bot Auto-Reply", target: "Strategist-Alpha", time: "1h ago", type: "bot", icon: MessageSquare },
  { id: 4, action: "Budget Optimized", target: "Campaign #402", time: "3h ago", type: "success", icon: TrendingUp },
  { id: 5, action: "User Joined", target: "Sarah Connor", time: "5h ago", type: "user", icon: Users },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f172a]/95 backdrop-blur-xl border border-white/10 p-4 rounded-xl shadow-2xl min-w-[200px]">
        <p className="text-slate-400 text-xs font-mono mb-3 pb-2 border-b border-white/10 uppercase tracking-widest">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center justify-between gap-4 text-sm mb-1.5 last:mb-0">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-300 capitalize text-xs font-medium">{entry.name}</span>
            </div>
            <span className="font-bold text-white font-mono">
              {entry.name === 'revenue' || entry.name === 'cost' || entry.name === 'profit' ? '$' : ''}
              {entry.value.toLocaleString()}
              {entry.name === 'margin' ? '%' : ''}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const Dashboard: React.FC<DashboardProps> = memo(({ agents = [], integrations = [] }) => {
  // Dynamic KPI Calculation
  const { activeAgentsCount, totalRevenue, connectedIntegrations } = useMemo(() => {
    const safeAgents = Array.isArray(agents) ? agents : [];
    const safeIntegrations = Array.isArray(integrations) ? integrations : [];

    return {
      activeAgentsCount: safeAgents.filter(a => a.status === 'active').length,
      totalRevenue: safeAgents.reduce((sum, agent) => sum + (agent.financials?.totalRevenue || 0), 0),
      connectedIntegrations: safeIntegrations.filter(i => i.status === 'connected').length
    };
  }, [agents, integrations]);

  const kpis: KPI[] = useMemo(() => [
    { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, change: '+12.5%', isPositive: true, icon: <DollarSign className="w-5 h-5" /> },
    { label: 'Active Agents', value: activeAgentsCount.toString(), change: '+2', isPositive: true, icon: <Cpu className="w-5 h-5" /> },
    { label: 'Integrations', value: `${connectedIntegrations}`, change: 'Stable', isPositive: true, icon: <LinkIcon className="w-5 h-5" /> },
    { label: 'Engagement Rate', value: '4.8%', change: '+0.8%', isPositive: true, icon: <Activity className="w-5 h-5" /> },
  ], [totalRevenue, activeAgentsCount, connectedIntegrations]);

  return (
    <div className="space-y-8 animate-slide-up pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Command Center</h1>
          <p className="text-slate-400 flex items-center gap-2 text-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            System Operational • {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-3">
          <button className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl border border-white/10 transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          <button className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95">
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, index) => (
          <div key={index} className="glass-card p-6 rounded-2xl group relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-glow hover:border-indigo-500/30">
            <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none">
               {React.cloneElement(kpi.icon as React.ReactElement, { className: "w-24 h-24 text-indigo-400" })}
            </div>
            
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-indigo-400 shadow-inner group-hover:scale-110 transition-transform duration-300">
                {kpi.icon}
              </div>
              <span className={`flex items-center text-xs font-bold px-2.5 py-1 rounded-lg border backdrop-blur-md ${
                kpi.isPositive 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              }`}>
                {kpi.isPositive ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                {kpi.change}
              </span>
            </div>
            
            <div className="relative z-10">
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">{kpi.label}</h3>
              <p className="text-3xl font-bold text-white tracking-tight group-hover:text-indigo-100 transition-colors">{kpi.value}</p>
            </div>
            
            {/* Progress Bar Mockup */}
            <div className="w-full h-1 bg-slate-800 rounded-full mt-4 overflow-hidden relative z-10">
               <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-shine" style={{ width: '65%' }}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* Financial Analytics Chart */}
        <div className="xl:col-span-3 glass-card rounded-2xl p-6 border border-white/5 flex flex-col h-[450px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                Performance Analytics
              </h2>
              <p className="text-xs text-slate-400">Revenue (Bars) vs Cost (Bars) vs Profit Margin (Line)</p>
            </div>
            <div className="flex items-center gap-4 bg-black/20 p-1 rounded-lg border border-white/5">
               {['Week', 'Month', 'Year'].map(t => (
                 <button key={t} className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${t === 'Week' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}>
                   {t}
                 </button>
               ))}
            </div>
          </div>
          
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.3}/>
                  </linearGradient>
                  <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.3}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                <YAxis yAxisId="left" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} />
                <Tooltip content={<CustomTooltip />} />
                
                <Bar yAxisId="left" dataKey="revenue" fill="url(#colorRevenue)" barSize={12} radius={[4, 4, 0, 0]} />
                <Bar yAxisId="left" dataKey="cost" fill="url(#colorCost)" barSize={12} radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="margin" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#1e293b', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System Health Widget */}
        <div className="xl:col-span-1 glass-card rounded-2xl p-6 border border-white/5 flex flex-col h-[450px] relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
           <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2 relative z-10">
             <Server className="w-5 h-5 text-emerald-400" />
             System Health
           </h2>
           <p className="text-xs text-slate-400 mb-6 relative z-10">Resource Consumption Monitor</p>
           
           <div className="flex-1 relative -ml-6">
              <ResponsiveContainer width="100%" height="100%">
                 <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="90%" barSize={15} data={systemHealthData}>
                    <RadialBar
                      background={{ fill: 'rgba(255,255,255,0.05)' }}
                      dataKey="uv"
                      cornerRadius={20}
                    />
                    <Legend 
                      iconSize={10} 
                      layout="vertical" 
                      verticalAlign="middle" 
                      wrapperStyle={{ right: 0, top: '35%' }}
                      content={(props) => {
                        const { payload } = props;
                        return (
                          <ul className="space-y-4">
                            {payload?.map((entry: any, index: number) => (
                              <li key={`item-${index}`} className="flex items-center gap-2 text-xs">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                                <span className="text-slate-300">{entry.value}</span>
                                <span className="text-white font-mono ml-auto">{systemHealthData[index].uv}%</span>
                              </li>
                            ))}
                          </ul>
                        );
                      }}
                    />
                 </RadialBarChart>
              </ResponsiveContainer>
              {/* Central Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pr-14">
                 <div className="text-2xl font-bold text-white">98%</div>
                 <div className="text-[10px] text-slate-500 uppercase tracking-wider">Uptime</div>
              </div>
           </div>
           
           <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/5 relative z-10">
              <div className="flex justify-between items-center text-xs mb-1">
                 <span className="text-slate-400">Total Requests</span>
                 <span className="text-white font-mono">1.2M</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                 <div className="h-full bg-indigo-500 w-[65%] rounded-full animate-pulse"></div>
              </div>
           </div>
        </div>

        {/* Traffic Source Pie */}
        <div className="xl:col-span-1 glass-card rounded-2xl p-6 border border-white/5 flex flex-col min-h-[350px]">
           <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
             <PieChart className="w-5 h-5 text-indigo-400" />
             Traffic Sources
           </h2>
           
           <div className="flex-1 relative">
              <ResponsiveContainer width="100%" height="100%">
                 <RePieChart>
                    <Pie
                      data={trafficSourceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {trafficSourceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                 </RePieChart>
              </ResponsiveContainer>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 <span className="text-3xl font-bold text-white">4.2k</span>
                 <span className="text-xs text-slate-400 uppercase tracking-widest">Visitors</span>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-2">
              {trafficSourceData.map((item, i) => (
                 <div key={i} className="flex items-center justify-between text-xs p-2 bg-white/5 rounded-lg border border-white/5">
                    <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.fill }} />
                       <span className="text-slate-300 truncate max-w-[60px]">{item.name}</span>
                    </div>
                    <span className="text-white font-mono">{item.value}%</span>
                 </div>
              ))}
           </div>
        </div>

        {/* Enhanced Activity Timeline */}
        <div className="xl:col-span-3 glass-card rounded-2xl p-6 border border-white/5 flex flex-col">
           <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-400" />
                Live Activity Log
              </h2>
              <button className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20">View All Logs</button>
           </div>
           
           <div className="flex-1 overflow-hidden relative">
              {/* Connection Line */}
              <div className="absolute left-6 top-4 bottom-4 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
              
              <div className="space-y-4">
                 {recentActivities.map((activity, idx) => (
                    <div key={activity.id} className="relative pl-14 group">
                       {/* Connector Dot */}
                       <div className={`
                          absolute left-[21px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-[#0f172a] z-10 transition-all duration-300 group-hover:scale-125
                          ${activity.type === 'ai' ? 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]' : 
                            activity.type === 'system' ? 'bg-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.5)]' :
                            activity.type === 'bot' ? 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]' :
                            activity.type === 'success' ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-500'}
                       `} />
                       
                       <div className="flex items-center justify-between bg-white/5 border border-white/5 hover:border-indigo-500/30 rounded-xl p-3 pr-6 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 hover:shadow-lg">
                          <div className="flex items-center gap-4">
                             <div className={`p-2 rounded-xl border border-white/5 shadow-inner ${
                                activity.type === 'ai' ? 'bg-purple-500/10 text-purple-400' : 
                                activity.type === 'system' ? 'bg-cyan-500/10 text-cyan-400' :
                                activity.type === 'bot' ? 'bg-indigo-500/10 text-indigo-400' :
                                activity.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-400'
                             }`}>
                                <activity.icon className="w-5 h-5" />
                             </div>
                             <div>
                                <h4 className="text-sm font-bold text-white">{activity.action}</h4>
                                <p className="text-xs text-slate-400">{activity.target}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <span className="text-[10px] font-mono text-slate-500 bg-black/20 px-2 py-1 rounded-md border border-white/5">{activity.time}</span>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        </div>

      </div>
    </div>
  );
});

export default Dashboard;