import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ContentStudio from './components/ContentStudio';
import CampaignPlanner from './components/CampaignPlanner';
import ChatAssistant from './components/ChatAssistant';
import AiEngineBuilder from './components/AiEngineBuilder';
import SettingsView from './components/SettingsView';
import BusinessManager from './components/BusinessManager';
import OnboardingTour from './components/OnboardingTour';
import { View, AgentConfig, PlatformIntegration } from './types';
import { Menu, X, Facebook, Globe, Linkedin, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { storageService } from './services/storageService';

// --- MOCK DATA INITIALIZATION ---
const initialAgents: AgentConfig[] = [
  {
    id: '1',
    name: 'Strategist-Alpha',
    role: 'Market Analyst',
    description: 'Analyzes competitor traffic and suggests keyword opportunities.',
    status: 'active',
    accessLevel: 'editor',
    capabilities: ['Data Analysis', 'Web Search'],
    permissions: ['read:analytics', 'write:reports'],
    systemInstruction: 'You are a senior market analyst...',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alpha',
    modelId: 'gemini-2.5-flash',
    connectionStatus: 'connected',
    tokenMetrics: { totalInputTokens: 145000, totalOutputTokens: 89000, costIncurred: 4.25, monthlyLimit: 1000000 },
    financials: { pricingModel: 'markup', baseCostPer1k: 0.0001, clientPricePer1k: 0.0005, totalRevenue: 44.50, profitMargin: 400 }
  },
  {
    id: '2',
    name: 'CopyFlow-X',
    role: 'Content Generator',
    description: 'Auto-generates weekly blog posts and social media snippets.',
    status: 'paused',
    accessLevel: 'viewer',
    capabilities: ['Content Generation'],
    permissions: ['read:trends', 'write:drafts'],
    systemInstruction: 'You are a creative copywriter...',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Flow',
    modelId: 'gemini-3-pro-preview',
    connectionStatus: 'disconnected',
    tokenMetrics: { totalInputTokens: 50000, totalOutputTokens: 120000, costIncurred: 12.50, monthlyLimit: 500000 },
    financials: { pricingModel: 'subscription', baseCostPer1k: 0.002, clientPricePer1k: 0.01, totalRevenue: 150.00, profitMargin: 90 }
  }
];

const initialIntegrations: PlatformIntegration[] = [
  {
    id: 'meta-1',
    name: 'Meta Business Suite',
    provider: 'meta',
    icon: Facebook,
    status: 'disconnected',
    assets: [],
    permissions: ['public_profile', 'pages_show_list', 'ads_management', 'leads_retrieval']
  },
  {
    id: 'google-1',
    name: 'Google Ads Manager',
    provider: 'google',
    icon: Globe,
    status: 'disconnected',
    assets: [],
    permissions: ['adwords', 'analytics.readonly']
  },
  {
    id: 'linkedin-1',
    name: 'LinkedIn Campaign Manager',
    provider: 'linkedin',
    icon: Linkedin,
    status: 'disconnected',
    assets: [],
    permissions: ['r_ads', 'r_organization_social']
  },
  {
    id: 'telegram-1',
    name: 'Telegram Bot API',
    provider: 'telegram',
    icon: Send,
    status: 'disconnected',
    assets: [],
    permissions: ['bot_command', 'push_messages', 'read_channels']
  }
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);
  
  // Shared State with Persistence
  const [agents, setAgents] = useState<AgentConfig[]>(() => 
    storageService.loadAgents(initialAgents)
  );
  
  const [integrations, setIntegrations] = useState<PlatformIntegration[]>(() => 
    storageService.loadIntegrations(initialIntegrations)
  );
  
  // Notification System
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Persist state changes
  useEffect(() => {
    storageService.saveAgents(agents);
  }, [agents]);

  useEffect(() => {
    storageService.saveIntegrations(integrations);
  }, [integrations]);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('nexus_tour_completed');
    if (!hasSeenTour) {
      const timer = setTimeout(() => setShowTour(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleTourClose = () => {
    setShowTour(false);
    localStorage.setItem('nexus_tour_completed', 'true');
  };

  const handleRestartTour = () => {
    setShowTour(true);
    setSidebarOpen(false);
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': 
        return <Dashboard agents={agents} integrations={integrations} />;
      case 'ai-engine': 
        return <AiEngineBuilder agents={agents} setAgents={setAgents} showNotification={showNotification} />;
      case 'content-studio': 
        return <ContentStudio />;
      case 'campaign-planner': 
        return <CampaignPlanner />;
      case 'chat-assistant': 
        return <ChatAssistant />;
      case 'settings': 
        return <SettingsView />;
      case 'business-manager': 
        return <BusinessManager integrations={integrations} setIntegrations={setIntegrations} showNotification={showNotification} />;
      default: 
        return <Dashboard agents={agents} integrations={integrations} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans text-slate-200 bg-[#020617]">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-[100] px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-up border ${
          notification.type === 'success' ? 'bg-emerald-600/90 border-emerald-500 text-white' : 'bg-rose-600/90 border-rose-500 text-white'
        }`}>
          {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-medium text-sm">{notification.message}</span>
        </div>
      )}

      <OnboardingTour 
        isOpen={showTour} 
        onClose={handleTourClose} 
        onNavigate={setCurrentView}
      />

      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar 
        currentView={currentView} 
        onNavigate={(view) => {
          setCurrentView(view);
          setSidebarOpen(false);
        }} 
        isOpen={sidebarOpen}
        onRestartTour={handleRestartTour}
      />

      <div className="flex-1 flex flex-col min-w-0 bg-transparent relative">
        <div className="md:hidden flex items-center justify-between p-4 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/50 sticky top-0 z-30">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400">
            SAR Platform
          </span>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-white p-2 hover:bg-slate-800/50 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative scroll-smooth">
          <div className="max-w-7xl mx-auto h-full">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;