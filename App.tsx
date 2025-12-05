import React, { useState, useEffect, lazy, Suspense } from 'react';
import Sidebar from './components/Sidebar';
import OnboardingTour from './components/OnboardingTour';
import { View, AgentConfig, PlatformIntegration } from './types';
import { Menu, X, Facebook, Globe, Linkedin, Send } from 'lucide-react';
import { storageService, initialAgents, initialIntegrations } from './services/storageService';
import { NotificationProvider } from './context/NotificationContext';
import { ErrorBoundary } from './components/ErrorBoundary';

// Lazy Load Views for Performance
const Dashboard = lazy(() => import('./components/Dashboard'));
const ContentStudio = lazy(() => import('./components/ContentStudio'));
const CampaignPlanner = lazy(() => import('./components/CampaignPlanner'));
const ChatAssistant = lazy(() => import('./components/ChatAssistant'));
const AiEngineBuilder = lazy(() => import('./components/AiEngineBuilder'));
const SettingsView = lazy(() => import('./components/SettingsView'));
const BusinessManager = lazy(() => import('./components/BusinessManager'));
const UserManagement = lazy(() => import('./components/UserManagement'));
const RevenueBilling = lazy(() => import('./components/RevenueBilling'));

// Loading Fallback Component
const LoadingScreen = () => (
  <div className="h-full w-full flex flex-col items-center justify-center space-y-4">
    <div className="relative">
      <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
      </div>
    </div>
    <p className="text-slate-400 text-sm font-medium animate-pulse">Initializing SAR Core...</p>
  </div>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);
  
  // Shared State with Persistence
  const [agents, setAgents] = useState<AgentConfig[]>(() => 
    storageService.loadAgents(initialAgents)
  );
  
  // Hydrate integrations to restore icons which are lost in JSON serialization
  const [integrations, setIntegrations] = useState<PlatformIntegration[]>(() => {
    const loaded = storageService.loadIntegrations(initialIntegrations);
    return loaded.map(item => {
      const original = initialIntegrations.find(i => i.id === item.id);
      return { ...item, icon: original ? original.icon : item.icon };
    });
  });

  // Re-attach icons on initial load just in case (double safety)
  useEffect(() => {
    setIntegrations(prev => prev.map(item => {
      if (!item.icon) {
        if (item.provider === 'meta') return { ...item, icon: Facebook };
        if (item.provider === 'google') return { ...item, icon: Globe };
        if (item.provider === 'linkedin') return { ...item, icon: Linkedin };
        if (item.provider === 'telegram') return { ...item, icon: Send };
      }
      return item;
    }));
  }, []);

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
        return <AiEngineBuilder agents={agents} setAgents={setAgents} />;
      case 'content-studio': 
        return <ContentStudio />;
      case 'campaign-planner': 
        return <CampaignPlanner />;
      case 'chat-assistant': 
        return <ChatAssistant />;
      case 'settings': 
        return <SettingsView />;
      case 'business-manager': 
        return <BusinessManager integrations={integrations} setIntegrations={setIntegrations} />;
      case 'user-management':
        return <UserManagement agents={agents} />;
      case 'revenue-billing':
        return <RevenueBilling />;
      default: 
        return <Dashboard agents={agents} integrations={integrations} />;
    }
  };

  return (
    <ErrorBoundary>
      <NotificationProvider>
        <div className="flex h-screen overflow-hidden font-sans text-slate-200 bg-[#020617]">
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
                <Suspense fallback={<LoadingScreen />}>
                  <ErrorBoundary>
                    {renderView()}
                  </ErrorBoundary>
                </Suspense>
              </div>
            </main>
          </div>
        </div>
      </NotificationProvider>
    </ErrorBoundary>
  );
};

export default App;