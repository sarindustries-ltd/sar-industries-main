import React, { useState } from 'react';
import { 
  Building2, 
  Globe, 
  Linkedin, 
  Facebook, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw, 
  X, 
  ShieldCheck, 
  Link as LinkIcon, 
  Plus, 
  ArrowRight, 
  Settings, 
  Activity, 
  Lock, 
  Send, 
  Bot,
  HelpCircle 
} from 'lucide-react';
import { PlatformIntegration, IntegrationAsset, BusinessManagerProps } from '../types';
import { useNotification } from '../context/NotificationContext';

const mockMetaAssets: IntegrationAsset[] = [
  { id: 'act_123456789', name: 'SAR Ad Account', type: 'ad_account', status: 'active' },
  { id: 'page_987654321', name: 'SAR Official Page', type: 'page', status: 'active' },
  { id: 'pixel_555555555', name: 'Web Event Pixel', type: 'pixel', status: 'active' }
];

const mockTelegramAssets: IntegrationAsset[] = [
  { id: 'bot_123456789', name: 'SAR Support Bot', type: 'bot', status: 'active' },
];

const BusinessManager: React.FC<BusinessManagerProps> = ({ integrations = [], setIntegrations }) => {
  const { showNotification } = useNotification();
  const [connectingPlatform, setConnectingPlatform] = useState<PlatformIntegration | null>(null);
  const [authStep, setAuthStep] = useState<'init' | 'login' | 'permissions' | 'success'>('init');
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [showManageModal, setShowManageModal] = useState<PlatformIntegration | null>(null);

  const safeIntegrations = Array.isArray(integrations) ? integrations : [];

  const startConnection = (platform: PlatformIntegration) => {
    setConnectingPlatform(platform);
    setAuthStep('init');
    
    // Simulate opening Auth Window
    setTimeout(() => {
        setAuthStep('login');
    }, 500);
  };

  const handleLogin = () => {
      setIsAuthLoading(true);
      setTimeout(() => {
          setIsAuthLoading(false);
          setAuthStep('permissions');
      }, 1500);
  };

  const handleConfirmPermissions = () => {
      setIsAuthLoading(true);
      setTimeout(() => {
          setIsAuthLoading(false);
          setAuthStep('success');
          
          // Update integration state
          setIntegrations(prev => prev.map(int => 
              int.id === connectingPlatform?.id 
              ? { 
                  ...int, 
                  status: 'connected', 
                  connectedAt: new Date(), 
                  assets: int.provider === 'meta' ? mockMetaAssets : 
                          int.provider === 'telegram' ? mockTelegramAssets : [] 
                } 
              : int
          ));
          showNotification(`Successfully connected to ${connectingPlatform?.name}`, 'success');
      }, 2000);
  };

  const closeAuthModal = () => {
      setConnectingPlatform(null);
      setAuthStep('init');
  };

  const disconnectPlatform = (id: string) => {
      setIntegrations(prev => prev.map(int => 
          int.id === id 
          ? { ...int, status: 'disconnected', connectedAt: undefined, assets: [] } 
          : int
      ));
      setShowManageModal(null);
      showNotification('Platform disconnected successfully', 'success');
  };

  const getProviderColor = (provider: string) => {
      switch(provider) {
          case 'meta': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
          case 'google': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
          case 'linkedin': return 'text-blue-600 bg-blue-600/10 border-blue-600/20';
          case 'telegram': return 'text-sky-400 bg-sky-500/10 border-sky-500/20';
          default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
      }
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-slide-up pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Building2 className="w-8 h-8 text-indigo-400" />
            Business Manager
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Connect and manage your marketing assets across Meta, Google, LinkedIn and Telegram. Centralize your ad accounts, pages, and bots.
          </p>
        </div>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {safeIntegrations.map((integration) => (
              <div key={integration.id} className="glass-card rounded-2xl p-6 border border-white/5 flex flex-col relative group hover:border-white/10 transition-colors">
                  <div className="flex justify-between items-start mb-6">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${getProviderColor(integration.provider)}`}>
                          {integration.icon ? <integration.icon className="w-8 h-8" /> : <HelpCircle className="w-8 h-8" />}
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border ${
                          integration.status === 'connected' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-slate-700/50 text-slate-400 border-slate-600/50'
                      }`}>
                          {integration.status === 'connected' ? (
                              <><CheckCircle className="w-3 h-3" /> Connected</>
                          ) : (
                              <><LinkIcon className="w-3 h-3" /> Disconnected</>
                          )}
                      </div>
                  </div>

                  <div className="flex-1 mb-6">
                      <h3 className="text-lg font-bold text-white mb-1">{integration.name}</h3>
                      <p className="text-sm text-slate-400">
                          {integration.status === 'connected' 
                           ? `Connected since ${integration.connectedAt ? new Date(integration.connectedAt).toLocaleDateString() : 'recently'}` 
                           : 'Connect to sync ad accounts and pages.'}
                      </p>
                  </div>

                  {integration.status === 'connected' ? (
                       <div className="space-y-3">
                           <div className="flex items-center justify-between text-xs text-slate-400 bg-white/5 p-2 rounded-lg">
                               <span className="flex items-center gap-1.5"><Activity className="w-3 h-3" /> Active Assets</span>
                               <span className="font-bold text-white">{integration.assets.length}</span>
                           </div>
                           <button 
                             onClick={() => setShowManageModal(integration)}
                             className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-sm font-medium border border-white/5 transition-colors flex items-center justify-center gap-2"
                           >
                               <Settings className="w-4 h-4" /> Manage Integration
                           </button>
                       </div>
                  ) : (
                      <button 
                        onClick={() => startConnection(integration)}
                        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 group-hover:translate-y-[-2px]"
                      >
                          Connect Platform <ArrowRight className="w-4 h-4" />
                      </button>
                  )}
              </div>
          ))}

          {/* New Integration Placeholder */}
          <div className="rounded-2xl border border-dashed border-white/10 flex flex-col items-center justify-center p-6 text-center hover:bg-white/5 transition-colors cursor-pointer group min-h-[250px]">
              <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Plus className="w-6 h-6 text-slate-500 group-hover:text-white" />
              </div>
              <h3 className="text-slate-400 font-bold mb-1 group-hover:text-white transition-colors">Add Custom Integration</h3>
              <p className="text-xs text-slate-500 max-w-[200px]">Connect specialized tools via API or webhook.</p>
          </div>
      </div>

      {/* Auth Flow Modal */}
      {connectingPlatform && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
              <div className="bg-[#1e293b] w-full max-w-md rounded-2xl shadow-2xl border border-white/10 overflow-hidden flex flex-col max-h-[90vh]">
                  {/* Modal Header */}
                  <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#0f172a]">
                      <div className="flex items-center gap-2">
                          <ShieldCheck className="w-5 h-5 text-emerald-400" />
                          <span className="text-sm font-bold text-white">Secure Connection</span>
                      </div>
                      <button onClick={closeAuthModal} className="text-slate-400 hover:text-white">
                          <X className="w-5 h-5" />
                      </button>
                  </div>

                  {/* Modal Content */}
                  <div className="p-8 flex-1 flex flex-col items-center text-center">
                      
                      {authStep === 'login' && (
                          <div className="space-y-6 w-full animate-slide-up">
                              <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center mx-auto shadow-xl">
                                  {connectingPlatform.provider === 'meta' && <Facebook className="w-10 h-10 text-blue-600" />}
                                  {connectingPlatform.provider === 'google' && <Globe className="w-10 h-10 text-orange-500" />}
                                  {connectingPlatform.provider === 'linkedin' && <Linkedin className="w-10 h-10 text-blue-700" />}
                                  {connectingPlatform.provider === 'telegram' && <Send className="w-10 h-10 text-sky-500" />}
                              </div>
                              <div>
                                  <h3 className="text-xl font-bold text-white mb-2">Connect {connectingPlatform.name}</h3>
                                  <p className="text-slate-400 text-sm">Log in to authorize SAR Platform to access your ad accounts and pages.</p>
                              </div>
                              <button 
                                onClick={handleLogin}
                                disabled={isAuthLoading}
                                className={`w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all ${
                                    connectingPlatform.provider === 'meta' ? 'bg-[#1877F2] hover:bg-[#166fe5]' : 
                                    connectingPlatform.provider === 'linkedin' ? 'bg-[#0077b5] hover:bg-[#006da5]' : 
                                    connectingPlatform.provider === 'telegram' ? 'bg-[#2AABEE] hover:bg-[#229ED9]' :
                                    'bg-white text-slate-900 hover:bg-gray-100'
                                }`}
                              >
                                  {isAuthLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : 'Log in & Continue'}
                              </button>
                          </div>
                      )}

                      {authStep === 'permissions' && (
                          <div className="space-y-6 w-full animate-slide-up text-left">
                              <div>
                                  <h3 className="text-lg font-bold text-white mb-4">Requesting Permissions</h3>
                                  <div className="space-y-3 bg-[#0f172a] p-4 rounded-xl border border-white/5">
                                      {connectingPlatform.permissions.map((perm, idx) => (
                                          <div key={idx} className="flex items-start gap-3">
                                              <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5" />
                                              <span className="text-sm text-slate-300">{perm.replace(/_/g, ' ')}</span>
                                          </div>
                                      ))}
                                  </div>
                              </div>
                              <div className="flex gap-3 pt-4">
                                  <button onClick={closeAuthModal} className="flex-1 py-3 text-slate-400 hover:text-white font-medium text-sm">Cancel</button>
                                  <button 
                                    onClick={handleConfirmPermissions}
                                    disabled={isAuthLoading}
                                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                                  >
                                      {isAuthLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Allow Access'}
                                  </button>
                              </div>
                          </div>
                      )}

                      {authStep === 'success' && (
                          <div className="space-y-6 w-full animate-slide-up">
                              <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto border border-emerald-500/20">
                                  <CheckCircle className="w-10 h-10 text-emerald-400" />
                              </div>
                              <div>
                                  <h3 className="text-xl font-bold text-white mb-2">Successfully Connected!</h3>
                                  <p className="text-slate-400 text-sm">SAR Platform now has access to your {connectingPlatform.name} assets.</p>
                              </div>
                              <button 
                                onClick={closeAuthModal}
                                className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-sm transition-colors"
                              >
                                  Return to Dashboard
                              </button>
                          </div>
                      )}
                  </div>
                  
                  {/* Fake URL Bar for realism */}
                  {authStep === 'login' && (
                      <div className="px-4 py-2 bg-black/40 text-[10px] text-slate-500 flex items-center justify-center gap-2 font-mono">
                          <Lock className="w-3 h-3" />
                          https://auth.{connectingPlatform.provider}.com/oauth/v2/authorize?client_id=sar_platform
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* Manage Integration Modal */}
      {showManageModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
             <div className="bg-[#1e293b] w-full max-w-2xl rounded-2xl shadow-2xl border border-white/10 flex flex-col max-h-[90vh]">
                 <div className="p-6 border-b border-white/10 flex justify-between items-center">
                     <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg border ${getProviderColor(showManageModal.provider)}`}>
                            {showManageModal.icon ? <showManageModal.icon className="w-5 h-5" /> : <Settings className="w-5 h-5" />}
                        </div>
                        <h3 className="text-lg font-bold text-white">Manage {showManageModal.name}</h3>
                     </div>
                     <button onClick={() => setShowManageModal(null)} className="text-slate-400 hover:text-white">
                        <X className="w-5 h-5" />
                     </button>
                 </div>
                 
                 <div className="p-6 overflow-y-auto custom-scrollbar">
                     <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Connected Assets</h4>
                     <div className="space-y-3 mb-8">
                         {showManageModal.assets.map((asset) => (
                             <div key={asset.id} className="flex items-center justify-between p-4 bg-[#0f172a] rounded-xl border border-white/5">
                                 <div className="flex items-center gap-3">
                                     <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center text-slate-400">
                                         {asset.type === 'page' ? <Globe className="w-4 h-4" /> : 
                                          asset.type === 'ad_account' ? <DollarSignIcon /> : 
                                          asset.type === 'bot' ? <Bot className="w-4 h-4" /> :
                                          <Activity className="w-4 h-4" />}
                                     </div>
                                     <div>
                                         <p className="text-sm font-bold text-white">{asset.name}</p>
                                         <p className="text-xs text-slate-500 flex items-center gap-1">
                                             ID: {asset.id} • <span className="capitalize">{asset.type.replace('_', ' ')}</span>
                                         </p>
                                     </div>
                                 </div>
                                 <div className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20 capitalize">
                                     {asset.status}
                                 </div>
                             </div>
                         ))}
                         {showManageModal.assets.length === 0 && (
                             <p className="text-slate-500 text-sm italic">No assets found or synced.</p>
                         )}
                     </div>

                     <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-xl">
                         <h4 className="text-rose-400 font-bold text-sm mb-2 flex items-center gap-2">
                             <AlertCircle className="w-4 h-4" /> Disconnect Integration
                         </h4>
                         <p className="text-xs text-slate-400 mb-4">
                             Revoking access will stop all data sync and ad management capabilities for this platform.
                         </p>
                         <button 
                           onClick={() => disconnectPlatform(showManageModal.id)}
                           className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg text-sm font-bold transition-colors border border-rose-500/20"
                         >
                             Disconnect & Revoke Access
                         </button>
                     </div>
                 </div>
             </div>
          </div>
      )}
    </div>
  );
};

// Helper Icon
const DollarSignIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
);

export default BusinessManager;