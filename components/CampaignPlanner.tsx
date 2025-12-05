import React, { useState } from 'react';
import { Target, Rocket, DollarSign, PieChart, Layers, ArrowRight, Activity, TrendingUp, Users, Eye } from 'lucide-react';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip as ReTooltip } from 'recharts';
import { generateCampaignStrategy } from '../services/aiService';
import { CampaignRequest, CampaignStrategyResult } from '../types';

const COLORS = ['#6366f1', '#a855f7', '#22d3ee', '#34d399', '#f43f5e'];

const CampaignPlanner: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [strategyResult, setStrategyResult] = useState<CampaignStrategyResult | null>(null);
  
  const [formData, setFormData] = useState<CampaignRequest>({
    productName: '',
    goal: '',
    budget: '',
    targetAudience: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await generateCampaignStrategy(formData);
    setStrategyResult(result);
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-slide-up">
      <div className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            <Layers className="w-8 h-8 text-indigo-400" />
            Strategy Planner
          </h2>
          <p className="text-slate-400 text-sm max-w-2xl">
            Develop data-driven marketing campaigns tailored to your specific goals and budget.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Form */}
        <div className="xl:col-span-4">
          <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-6 shadow-xl sticky top-8 border border-white/5">
            <div className="flex items-center space-x-2 text-indigo-400 mb-2 p-2 bg-indigo-500/10 rounded-lg w-fit border border-indigo-500/20">
              <Activity className="w-4 h-4" />
              <h3 className="font-bold uppercase tracking-wider text-[10px]">Campaign Parameters</h3>
            </div>
            
            <div className="space-y-5">
              <div className="group">
                <div className="relative">
                  <input 
                    type="text"
                    required
                    id="brandName"
                    className="block px-4 pb-2.5 pt-5 w-full text-sm text-white bg-[#0f172a] border border-slate-700 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-indigo-500 peer transition-colors pl-11"
                    placeholder=" "
                    value={formData.productName}
                    onChange={(e) => setFormData({...formData, productName: e.target.value})}
                  />
                  <Rocket className="absolute left-4 top-4 w-4 h-4 text-slate-500 peer-focus:text-indigo-400 transition-colors" />
                  <label htmlFor="brandName" className="absolute text-sm text-slate-500 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-11 peer-focus:text-indigo-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">
                    Brand Name
                  </label>
                </div>
              </div>

              <div className="group">
                <div className="relative">
                  <select 
                    id="campaignGoal"
                    className="block px-4 pb-2.5 pt-5 w-full text-sm text-white bg-[#0f172a] border border-slate-700 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-indigo-500 peer transition-colors pl-11 cursor-pointer"
                    value={formData.goal}
                    onChange={(e) => setFormData({...formData, goal: e.target.value})}
                  >
                    <option value="" disabled></option>
                    <option value="Brand Awareness">Brand Awareness</option>
                    <option value="Lead Generation">Lead Generation</option>
                    <option value="Sales Conversion">Sales Conversion</option>
                    <option value="User Retention">User Retention</option>
                  </select>
                  <Target className="absolute left-4 top-4 w-4 h-4 text-slate-500 peer-focus:text-indigo-400 transition-colors" />
                  <label htmlFor="campaignGoal" className="absolute text-sm text-slate-500 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-11 peer-focus:text-indigo-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">
                    Primary Goal
                  </label>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              <div className="group">
                <div className="relative">
                  <input 
                    type="text"
                    required
                    id="budget"
                    className="block px-4 pb-2.5 pt-5 w-full text-sm text-white bg-[#0f172a] border border-slate-700 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-indigo-500 peer transition-colors pl-11"
                    placeholder=" "
                    value={formData.budget}
                    onChange={(e) => setFormData({...formData, budget: e.target.value})}
                  />
                  <DollarSign className="absolute left-4 top-4 w-4 h-4 text-slate-500 peer-focus:text-indigo-400 transition-colors" />
                  <label htmlFor="budget" className="absolute text-sm text-slate-500 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-11 peer-focus:text-indigo-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">
                    Budget
                  </label>
                </div>
              </div>

              <div className="group">
                <div className="relative">
                  <textarea 
                    required
                    id="audience"
                    className="block px-4 pb-2.5 pt-5 w-full text-sm text-white bg-[#0f172a] border border-slate-700 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-indigo-500 peer transition-colors h-32 resize-none custom-scrollbar placeholder-transparent"
                    placeholder=" "
                    value={formData.targetAudience}
                    onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
                  />
                  <Users className="absolute left-4 top-4 w-4 h-4 text-slate-500 peer-focus:text-indigo-400 transition-colors" />
                  <label htmlFor="audience" className="absolute text-sm text-slate-500 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-11 peer-focus:text-indigo-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">
                    Target Audience
                  </label>
                </div>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className={`w-full py-4 px-4 rounded-xl text-sm font-bold text-white transition-all transform hover:scale-[1.02] shadow-lg group relative overflow-hidden
                ${loading 
                  ? 'bg-slate-800 cursor-wait opacity-80' 
                  : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/25'}
              `}
            >
              <span className="relative z-10 flex items-center justify-center">
                {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3" />
                      Constructing Strategy...
                    </>
                ) : (
                  <>
                    Generate Strategy <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
              {!loading && <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>}
            </button>
          </form>
        </div>

        {/* Results */}
        <div className="xl:col-span-8">
          <div className="glass-card rounded-2xl p-8 h-full min-h-[700px] flex flex-col shadow-2xl relative overflow-hidden border border-white/5">
             {/* Background glow effect */}
             <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none"></div>
             
             <div className="flex items-center space-x-3 mb-8 pb-6 border-b border-white/5 relative z-10">
               <div className="p-2.5 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 rounded-xl border border-white/5 shadow-inner">
                 <PieChart className="w-6 h-6 text-purple-400" />
               </div>
               <div>
                 <h3 className="text-xl font-bold text-white">Strategic Roadmap</h3>
                 <p className="text-xs text-slate-500 font-medium">AI-Generated Campaign Plan</p>
               </div>
             </div>

             <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar relative z-10">
                {strategyResult ? (
                  <div className="space-y-8 animate-fade-in">
                    {/* Projected Analytics Section */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {strategyResult.metrics.map((metric, idx) => (
                        <div key={idx} className="bg-white/5 border border-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors group">
                          <p className="text-xs text-slate-400 font-medium mb-1 truncate">{metric.label}</p>
                          <p className="text-xl font-bold text-white tracking-tight group-hover:text-indigo-200 transition-colors">{metric.value}</p>
                          <p className="text-xs text-emerald-400 font-medium mt-1 flex items-center gap-1">
                             <TrendingUp className="w-3 h-3" /> {metric.trend}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Strategy Text */}
                      <div className="lg:col-span-2 prose prose-invert prose-lg max-w-none">
                         <div className="text-slate-300 leading-relaxed space-y-6">
                            <div dangerouslySetInnerHTML={{ __html: strategyResult.content
                              .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-6 pb-2 border-b border-white/5">$1</h1>')
                              .replace(/^## (.*$)/gim, '<div class="flex items-center mt-10 mb-4"><span class="w-1.5 h-6 bg-purple-500 rounded-full mr-3 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></span><h2 class="text-xl font-semibold text-white">$1</h2></div>')
                              .replace(/^### (.*$)/gim, '<h3 class="text-lg font-medium text-indigo-300 mt-6 mb-2 flex items-center gap-2"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>$1</h3>')
                              .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold bg-white/5 px-1 rounded">$1</strong>')
                              .replace(/\n/g, '<br/>')
                            }} />
                         </div>
                      </div>

                      {/* Budget Allocation Chart */}
                      <div className="lg:col-span-1">
                        <div className="bg-[#0f172a]/40 border border-white/5 rounded-2xl p-5 sticky top-0">
                          <h4 className="text-sm font-bold text-white mb-4 flex items-center">
                            <DollarSign className="w-4 h-4 text-emerald-400 mr-2" />
                            Budget Allocation
                          </h4>
                          <div className="h-[200px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <RePieChart>
                                <Pie
                                  data={strategyResult.allocation as any[]}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={60}
                                  outerRadius={80}
                                  paddingAngle={5}
                                  dataKey="percentage"
                                  stroke="none"
                                >
                                  {strategyResult.allocation.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                  ))}
                                </Pie>
                                <ReTooltip 
                                  contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc' }}
                                  itemStyle={{ color: '#f8fafc' }}
                                />
                              </RePieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="space-y-3 mt-4">
                            {strategyResult.allocation.map((item, index) => (
                              <div key={index} className="flex items-center justify-between text-xs p-2 bg-white/5 rounded-lg border border-white/5">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full shadow-[0_0_8px]" style={{ backgroundColor: COLORS[index % COLORS.length], boxShadow: `0 0 8px ${COLORS[index % COLORS.length]}` }}></div>
                                  <span className="text-slate-300">{item.channel}</span>
                                </div>
                                <span className="font-bold text-white">{item.percentage}%</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-60 min-h-[500px]">
                    <div className="relative">
                        <div className="absolute inset-0 bg-purple-500 blur-xl opacity-20 rounded-full animate-pulse-slow"></div>
                        <div className="relative w-24 h-24 bg-[#0f172a] rounded-full flex items-center justify-center mb-6 border border-slate-700/50 shadow-2xl">
                            <Target className="w-10 h-10 text-purple-400" />
                        </div>
                    </div>
                    <p className="text-xl font-medium text-white mb-2">Strategy Awaits</p>
                    <p className="text-sm max-w-md text-center text-slate-400">
                      Enter your campaign details on the left to receive a comprehensive, actionable marketing strategy generated by AI.
                    </p>
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignPlanner;