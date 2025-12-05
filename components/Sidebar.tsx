import React, { memo } from 'react';
import { 
  LayoutDashboard, 
  PenTool, 
  Briefcase, 
  MessageSquare, 
  Settings, 
  LogOut,
  ChevronRight,
  HelpCircle,
  Cpu,
  Building2,
  Users,
  Banknote,
  Command
} from 'lucide-react';
import { NavItem, View } from '../types';

interface SidebarProps {
  currentView: View;
  onNavigate: (view: View) => void;
  isOpen: boolean;
  onRestartTour?: () => void;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'business-manager', label: 'Business Manager', icon: Building2 },
  { id: 'revenue-billing', label: 'Revenue & Billing', icon: Banknote },
  { id: 'ai-engine', label: 'AI Engine', icon: Cpu },
  { id: 'content-studio', label: 'Content Studio', icon: PenTool },
  { id: 'campaign-planner', label: 'Strategy Planner', icon: Briefcase },
  { id: 'chat-assistant', label: 'SAR Assistant', icon: MessageSquare },
  { id: 'user-management', label: 'Team & Users', icon: Users },
];

const Sidebar: React.FC<SidebarProps> = memo(({ currentView, onNavigate, isOpen, onRestartTour }) => {
  return (
    <div className={`
      fixed inset-y-4 left-4 z-50 w-72 rounded-3xl transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1)
      ${isOpen ? 'translate-x-0' : '-translate-x-[120%]'} md:translate-x-0 md:static md:inset-auto md:h-screen md:rounded-none md:py-0
      glass-panel flex flex-col border-white/5 md:border-r shadow-2xl md:shadow-none
    `}>
      {/* Brand Header */}
      <div className="h-24 flex items-center px-6 relative">
        <div className="flex items-center gap-3 group cursor-pointer w-full">
          {/* Logo with spinning effect on hover */}
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-glow group-hover:rotate-12 transition-all duration-500">
             <div className="absolute inset-0 bg-white/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <Command className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight group-hover:text-indigo-300 transition-colors">
              SAR Platform
            </h1>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Enterprise V2</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 px-4 space-y-8 overflow-y-auto custom-scrollbar">
        <div>
          <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 pl-5 opacity-60">Main Menu</p>
          <div className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`
                  w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 group relative overflow-hidden
                  ${currentView === item.id 
                    ? 'bg-gradient-to-r from-indigo-600/20 to-purple-600/10 text-white border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}
                `}
              >
                <div className="flex items-center gap-3.5 relative z-10">
                  <item.icon className={`w-5 h-5 transition-colors duration-300 ${currentView === item.id ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-300'}`} />
                  <span>{item.label}</span>
                </div>
                {currentView === item.id && (
                  <div className="absolute right-0 top-0 bottom-0 w-1 bg-indigo-500 shadow-[0_0_10px_#6366f1]" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 pl-5 opacity-60">System</p>
          <div className="space-y-1">
            {onRestartTour && (
              <button 
                onClick={onRestartTour}
                className="w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors group border border-transparent"
              >
                <HelpCircle className="w-5 h-5 mr-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                Help & Tour
              </button>
            )}
            <button 
              onClick={() => onNavigate('settings')}
              className={`
                w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-colors group border border-transparent
                ${currentView === 'settings' 
                  ? 'bg-indigo-600/10 text-white border-indigo-500/20' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'}
              `}
            >
              <Settings className={`w-5 h-5 mr-3.5 transition-colors ${currentView === 'settings' ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-300'}`} />
              Settings
            </button>
            <button className="w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors group border border-transparent">
              <LogOut className="w-5 h-5 mr-3.5 text-slate-500 group-hover:text-rose-400 transition-colors" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-white/5 bg-[#020617]/30 backdrop-blur-md">
        <div className="glass-card rounded-2xl p-3 flex items-center gap-3 cursor-pointer group hover:bg-white/10 transition-colors border border-white/5 hover:border-indigo-500/30">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-white font-bold border border-white/10 group-hover:border-indigo-500/50 transition-colors shadow-inner text-xs">
              SR
            </div>
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-[#020617] rounded-full flex items-center justify-center">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate group-hover:text-indigo-200 transition-colors">Saiful Alam Rafi</p>
            <p className="text-[10px] text-slate-500 truncate font-mono">ID: SAR-8842</p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-transform group-hover:translate-x-1" />
        </div>
        <div className="text-center mt-3">
          <p className="text-[9px] text-slate-600 font-medium tracking-wide opacity-50 hover:opacity-100 transition-opacity">v2.4.0 • SAR NETWORK</p>
        </div>
      </div>
    </div>
  );
});

export default Sidebar;