import React, { useState, useEffect, useRef } from 'react';
import { 
  User, 
  Bell, 
  CreditCard, 
  Shield, 
  Save, 
  Check, 
  Mail, 
  Globe, 
  Laptop,
  AlertTriangle,
  Clock,
  Database,
  Cloud,
  HardDrive,
  RefreshCw,
  UploadCloud,
  CheckCircle,
  X,
  Server,
  Send,
  Terminal,
  CloudLightning,
  Code,
  GitBranch,
  Rocket,
  FolderOpen
} from 'lucide-react';
import { StorageIntegration, StorageProviderType, HostingIntegration, HostingProviderType, DomainConfig, DeploymentLog, AccountProfile } from '../types';
import { storageService } from '../services/storageService';
import FileBrowser from './FileBrowser';

// Extracted Component to prevent re-definition on render
const TabButton = ({ id, label, icon: Icon, activeTab, setActiveTab }: { id: string, label: string, icon: any, activeTab: string, setActiveTab: (id: any) => void }) => (
  <button
    onClick={() => setActiveTab(id)}
    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      activeTab === id 
        ? 'bg-indigo-600/10 text-white border border-indigo-600/20 shadow-[0_0_20px_rgba(99,102,241,0.1)]' 
        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
    }`}
  >
    <Icon className={`w-4 h-4 ${activeTab === id ? 'text-indigo-400' : 'text-slate-500'}`} />
    {label}
  </button>
);

const SettingsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'account' | 'notifications' | 'billing' | 'security' | 'storage' | 'hosting'>('account');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  
  // Storage State
  const [storageIntegrations, setStorageIntegrations] = useState<StorageIntegration[]>([]);
  const [isBackingUp, setIsBackingUp] = useState<StorageProviderType | null>(null);
  const [fileBrowserProvider, setFileBrowserProvider] = useState<{id: StorageProviderType, name: string} | null>(null);

  // Hosting & Domain State
  const [hostingIntegrations, setHostingIntegrations] = useState<HostingIntegration[]>([]);
  const [domainConfig, setDomainConfig] = useState<DomainConfig>({ domain: '', status: 'unconfigured' });
  const [deployLogs, setDeployLogs] = useState<DeploymentLog[]>([]);
  const [isDeploying, setIsDeploying] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const [customDomainInput, setCustomDomainInput] = useState('');

  // Form State
  const [accountForm, setAccountForm] = useState<AccountProfile>({
    name: 'Saiful Alam Rafi',
    email: 'sarindustriesltd@gmail.com',
    role: 'CEO/Founder',
    bio: 'Founder of SAR INDUSTRIES NETWORK. Leading digital transformation and AI adoption strategies in Bangladesh and beyond.',
    language: 'English (US)',
    timezone: 'UTC+06:00 (Dhaka)'
  });

  useEffect(() => {
    setStorageIntegrations(storageService.loadStorageConfig());
    setHostingIntegrations(storageService.loadHostingConfig());
    const savedDomain = storageService.loadDomainConfig();
    setDomainConfig(savedDomain);
    setCustomDomainInput(savedDomain.domain);
    
    // Load persisted profile
    const savedProfile = storageService.loadAccountProfile();
    setAccountForm(savedProfile);
  }, []);

  const [notificationForm, setNotificationForm] = useState({
    emailDigest: true,
    performanceAlerts: true,
    aiSuggestions: false,
    securityAlerts: true,
    pushNotifications: true
  });

  const handleSave = () => {
    setIsSaving(true);
    storageService.saveStorageConfig(storageIntegrations);
    storageService.saveHostingConfig(hostingIntegrations);
    storageService.saveDomainConfig(domainConfig);
    storageService.saveAccountProfile(accountForm);
    setTimeout(() => {
      setIsSaving(false);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 800);
  };

  const toggleStorageConnection = (id: StorageProviderType) => {
    setStorageIntegrations(prev => prev.map(item => {
      if (item.id === id) {
        // Toggle Logic
        const newStatus = !item.connected;
        return {
          ...item,
          connected: newStatus,
          username: newStatus ? accountForm.email : undefined,
          usedPercentage: newStatus ? Math.floor(Math.random() * 40) + 10 : 0
        };
      }
      return item;
    }));
  };

  const handleBackup = async (id: StorageProviderType) => {
    if (isBackingUp) return;
    setIsBackingUp(id);
    const result = await storageService.triggerBackup(id);
    
    setStorageIntegrations(prev => prev.map(item => 
      item.id === id 
        ? { ...item, lastBackup: result.timestamp } 
        : item
    ));
    
    setIsBackingUp(null);
  };

  // Hosting Logic
  const toggleHostingConnection = (id: HostingProviderType) => {
    setHostingIntegrations(prev => prev.map(item => 
      item.id === id ? { ...item, connected: !item.connected, status: 'idle' } : item
    ));
  };

  const toggleAutoDeploy = (id: HostingProviderType) => {
    setHostingIntegrations(prev => prev.map(item => 
      item.id === id ? { ...item, autoDeploy: !item.autoDeploy } : item
    ));
  };

  // Domain Logic
  const handleConnectDomain = () => {
    if (!customDomainInput) return;
    setDomainConfig({
      domain: customDomainInput,
      status: 'pending',
      dnsRecords: [
        { type: 'CNAME', name: 'www', value: 'cname.sar-platform.com' },
        { type: 'A', name: '@', value: '76.76.21.21' }
      ]
    });
  };

  const handleVerifyDNS = () => {
    setIsSaving(true); // Reusing loading spinner
    setTimeout(() => {
      setDomainConfig(prev => ({ ...prev, status: 'active' }));
      setIsSaving(false);
    }, 2000);
  };

  // Deployment CLI Simulation
  const triggerDeployment = () => {
    if (isDeploying) return;
    setIsDeploying(true);
    setDeployLogs([{ timestamp: new Date().toISOString(), message: 'Initializing SAR CLI v2.4.0...', type: 'info' }]);
    
    const activeProvider = hostingIntegrations.find(h => h.connected);
    const providerName = activeProvider ? activeProvider.name : 'Local Sandbox';

    const steps = [
      { msg: `Target: Production Environment (${providerName})`, delay: 800 },
      { msg: 'Reading configuration from sar.config.json...', delay: 1500 },
      { msg: 'Optimizing static assets (images, fonts)...', delay: 2400 },
      { msg: 'Compiling React components...', delay: 3500 },
      { msg: 'Generating server-side nodes...', delay: 4800 },
      { msg: 'Running integration tests...', delay: 5500 },
      { msg: 'Tests passed (14/14) [Coverage 98%]', delay: 6200, type: 'success' },
      { msg: 'Uploading build artifacts...', delay: 7000 },
      { msg: 'Verifying edge cache propagation...', delay: 8000 },
      { msg: `Deployment complete! App is live at https://${domainConfig.domain || 'app.sar-platform.com'}`, delay: 9000, type: 'success' },
      { msg: 'Realtime metrics stream active.', delay: 9500, type: 'info' }
    ];

    steps.forEach(({ msg, delay, type }) => {
      setTimeout(() => {
        setDeployLogs(prev => [...prev, { 
          timestamp: new Date().toISOString(), 
          message: msg, 
          type: (type as any) || 'info' 
        }]);
      }, delay);
    });

    setTimeout(() => {
      setIsDeploying(false);
      setHostingIntegrations(prev => prev.map(h => 
        h.connected ? { ...h, lastDeployment: new Date().toLocaleString(), status: 'live' } : h
      ));
    }, 10000);
  };

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [deployLogs]);

  return (
    <div className="h-full flex flex-col gap-6 animate-slide-up pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            Settings
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Manage your personal details, workspace preferences, and security settings.
          </p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-lg ${
             saveStatus === 'saved' 
               ? 'bg-emerald-600 hover:bg-emerald-500' 
               : 'bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/25'
          }`}
        >
          {isSaving ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : saveStatus === 'saved' ? (
            <Check className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saveStatus === 'saved' ? 'Saved Successfully' : 'Save Changes'}
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-3">
          <div className="glass-card rounded-2xl p-4 space-y-2">
            <TabButton id="account" label="Account & Profile" icon={User} activeTab={activeTab} setActiveTab={setActiveTab} />
            <TabButton id="hosting" label="Hosting & Domain" icon={Server} activeTab={activeTab} setActiveTab={setActiveTab} />
            <TabButton id="storage" label="Storage & Database" icon={Database} activeTab={activeTab} setActiveTab={setActiveTab} />
            <TabButton id="notifications" label="Notifications" icon={Bell} activeTab={activeTab} setActiveTab={setActiveTab} />
            <TabButton id="billing" label="Billing & Plans" icon={CreditCard} activeTab={activeTab} setActiveTab={setActiveTab} />
            <TabButton id="security" label="Security & Login" icon={Shield} activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
          
          <div className="glass-card rounded-2xl p-6 mt-6 border border-rose-500/20 bg-rose-500/5">
             <h4 className="text-rose-400 font-bold text-sm mb-2 flex items-center gap-2">
               <AlertTriangle className="w-4 h-4" /> Danger Zone
             </h4>
             <p className="text-xs text-slate-400 mb-4 leading-relaxed">
               Permanently delete your account and all associated data. This action cannot be undone.
             </p>
             <button className="w-full py-2 text-xs font-bold text-rose-400 border border-rose-500/30 rounded-lg hover:bg-rose-500/10 transition-colors">
               Delete Account
             </button>
          </div>
          
          <div className="mt-6 text-center">
            <p className="text-[10px] text-slate-600">© 2025 SAR INDUSTRIES NETWORK</p>
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9">
          <div className="glass-card rounded-2xl p-8 min-h-[600px] border border-white/5 relative overflow-hidden">
            
            {/* Account Settings */}
            {activeTab === 'account' && (
              <div className="space-y-8 animate-fade-in">
                <div className="flex items-center gap-6 pb-8 border-b border-white/5">
                   <div className="relative">
                     <div className="w-24 h-24 rounded-2xl bg-slate-700 flex items-center justify-center text-3xl font-bold text-white border-2 border-slate-600">SR</div>
                     <button className="absolute -bottom-2 -right-2 p-2 bg-indigo-600 rounded-lg border border-[#0f172a] hover:bg-indigo-500 transition-colors text-white">
                        <User className="w-4 h-4" />
                     </button>
                   </div>
                   <div>
                     <h3 className="text-xl font-bold text-white">{accountForm.name}</h3>
                     <p className="text-slate-400">{accountForm.role}</p>
                     <p className="text-xs text-indigo-400 mt-1">SAR Platform Owner</p>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
                     <input 
                        type="text" 
                        value={accountForm.name}
                        onChange={(e) => setAccountForm({...accountForm, name: e.target.value})}
                        className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all"
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Job Title / Role</label>
                     <input 
                        type="text" 
                        value={accountForm.role}
                        onChange={(e) => setAccountForm({...accountForm, role: e.target.value})}
                        className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all"
                     />
                   </div>
                   <div className="col-span-full space-y-2">
                     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Email Address</label>
                     <div className="relative">
                       <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                       <input 
                          type="email" 
                          value={accountForm.email}
                          onChange={(e) => setAccountForm({...accountForm, email: e.target.value})}
                          className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all"
                       />
                     </div>
                   </div>
                   <div className="col-span-full space-y-2">
                     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Bio</label>
                     <textarea 
                        value={accountForm.bio}
                        onChange={(e) => setAccountForm({...accountForm, bio: e.target.value})}
                        className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all h-24 resize-none"
                     />
                   </div>
                   
                   <div className="space-y-2">
                     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Language</label>
                     <div className="relative">
                       <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                       <select 
                          value={accountForm.language}
                          onChange={(e) => setAccountForm({...accountForm, language: e.target.value})}
                          className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none appearance-none cursor-pointer"
                       >
                         <option>English (US)</option>
                         <option>Bengali</option>
                       </select>
                     </div>
                   </div>

                   <div className="space-y-2">
                     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Timezone</label>
                     <div className="relative">
                       <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                       <select 
                          value={accountForm.timezone}
                          onChange={(e) => setAccountForm({...accountForm, timezone: e.target.value})}
                          className="w-full bg-[#0f172a]/50 border border-slate-700/50 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none appearance-none cursor-pointer"
                       >
                         <option>UTC+06:00 (Dhaka)</option>
                         <option>UTC+00:00 (GMT)</option>
                         <option>UTC-08:00 (Pacific Time)</option>
                       </select>
                     </div>
                   </div>
                </div>
              </div>
            )}

            {/* Hosting & Domain Settings */}
            {activeTab === 'hosting' && (
              <div className="space-y-8 animate-fade-in">
                <div className="pb-6 border-b border-white/5 flex justify-between items-end">
                   <div>
                     <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                       <CloudLightning className="w-5 h-5 text-indigo-400" />
                       Hosting & Domain
                     </h3>
                     <p className="text-slate-400 text-sm">Configure custom domains, cloud hosting providers, and deployment pipelines.</p>
                   </div>
                   <div className="text-right">
                     <button 
                       onClick={triggerDeployment}
                       disabled={isDeploying}
                       className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all disabled:opacity-50"
                     >
                       {isDeploying ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
                       {isDeploying ? 'Deploying...' : 'Trigger Deployment'}
                     </button>
                   </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                  {/* Left Col: Domain & Providers */}
                  <div className="space-y-6">
                    {/* Custom Domain Section */}
                    <div className="bg-[#0f172a] border border-white/5 rounded-2xl p-6">
                      <h4 className="text-white font-bold flex items-center gap-2 mb-4">
                        <Globe className="w-4 h-4 text-emerald-400" /> Custom Domain
                      </h4>
                      <div className="space-y-4">
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="e.g. app.sar-industries.com"
                            value={customDomainInput}
                            onChange={(e) => setCustomDomainInput(e.target.value)}
                            disabled={domainConfig.status === 'active' || domainConfig.status === 'pending'}
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:border-indigo-500 outline-none"
                          />
                          {domainConfig.status === 'unconfigured' && (
                            <button 
                              onClick={handleConnectDomain}
                              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-500 transition-colors"
                            >
                              Connect
                            </button>
                          )}
                          {(domainConfig.status === 'active' || domainConfig.status === 'pending') && (
                            <button 
                              onClick={() => {
                                setDomainConfig({ domain: '', status: 'unconfigured' });
                                setCustomDomainInput('');
                              }}
                              className="px-4 py-2 bg-white/5 text-slate-300 hover:text-white rounded-xl text-sm font-bold border border-white/10 hover:bg-white/10"
                            >
                              Disconnect
                            </button>
                          )}
                        </div>

                        {domainConfig.status === 'pending' && (
                          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 animate-fade-in">
                             <div className="flex items-start gap-3 mb-3">
                               <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5" />
                               <div>
                                 <h5 className="text-sm font-bold text-amber-400">DNS Verification Required</h5>
                                 <p className="text-xs text-slate-400">Add the following records to your DNS provider.</p>
                               </div>
                             </div>
                             <div className="space-y-2 bg-black/20 rounded-lg p-3 mb-3">
                               {domainConfig.dnsRecords?.map((record, i) => (
                                 <div key={i} className="flex justify-between text-xs font-mono">
                                   <span className="text-slate-500">{record.type}</span>
                                   <span className="text-slate-300">{record.name}</span>
                                   <span className="text-white select-all">{record.value}</span>
                                 </div>
                               ))}
                             </div>
                             <button 
                               onClick={handleVerifyDNS}
                               className="w-full py-2 bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 rounded-lg text-xs font-bold transition-colors"
                             >
                               Verify DNS Records
                             </button>
                          </div>
                        )}

                        {domainConfig.status === 'active' && (
                          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
                            <CheckCircle className="w-4 h-4" />
                            Domain Active & SSL Secured
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cloud Providers */}
                    <div className="space-y-3">
                      <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider ml-1">Free Tier Cloud Hosting</h4>
                      {hostingIntegrations.map((provider) => (
                        <div key={provider.id} className="bg-[#0f172a] border border-white/5 rounded-xl p-4 flex flex-col gap-3 group hover:border-indigo-500/30 transition-all">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${provider.connected ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400' : 'bg-white/5 border-white/10 text-slate-500'}`}>
                                {provider.id === 'vercel' && <svg className="w-5 h-5" viewBox="0 0 1155 1000" fill="currentColor"><path d="M577.344 0L1154.69 1000H0L577.344 0Z" /></svg>}
                                {provider.id === 'netlify' && <CloudLightning className="w-5 h-5" />}
                                {provider.id === 'github_pages' && <GitBranch className="w-5 h-5" />}
                                {provider.id === 'render' && <Server className="w-5 h-5" />}
                                {provider.id === 'firebase' && <Database className="w-5 h-5" />}
                              </div>
                              <div>
                                <h5 className={`font-bold text-sm ${provider.connected ? 'text-white' : 'text-slate-400'}`}>{provider.name}</h5>
                                <p className="text-[10px] text-slate-500">{provider.connected ? 'Connected' : 'Not Connected'}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              {provider.connected && (
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <span className="text-[10px] text-slate-400 font-medium">Auto-Deploy</span>
                                  <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${provider.autoDeploy ? 'bg-emerald-500' : 'bg-slate-700'}`} onClick={() => toggleAutoDeploy(provider.id)}>
                                    <div className={`w-3 h-3 rounded-full bg-white shadow-sm transform transition-transform ${provider.autoDeploy ? 'translate-x-4' : 'translate-x-0'}`} />
                                  </div>
                                </label>
                              )}
                              <button 
                                onClick={() => toggleHostingConnection(provider.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                                  provider.connected 
                                    ? 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white' 
                                    : 'bg-indigo-600 text-white border-transparent hover:bg-indigo-500'
                                }`}
                              >
                                {provider.connected ? 'Disconnect' : 'Connect'}
                              </button>
                            </div>
                          </div>
                          
                          {/* Last Deployment Status */}
                          {provider.connected && provider.autoDeploy && (
                            <div className="mt-1 pt-3 border-t border-white/5 flex items-center gap-2 animate-fade-in pl-1">
                               <div className="relative flex h-2 w-2">
                                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                 <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                               </div>
                               <p className="text-[10px] text-slate-400">
                                 Auto-Deploy Active. Last successful build: <span className="text-slate-200 font-mono font-medium">{provider.lastDeployment || 'Pending...'}</span>
                               </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Col: Terminal */}
                  <div className="flex flex-col h-full min-h-[500px]">
                    <div className="flex items-center justify-between mb-2 px-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Terminal className="w-4 h-4" />
                        <span className="text-xs font-mono font-bold">SAR-CLI.exe</span>
                      </div>
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
                      </div>
                    </div>
                    <div className="flex-1 bg-[#09090b] rounded-xl border border-white/10 p-4 font-mono text-xs overflow-hidden flex flex-col shadow-inner">
                       <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1">
                         <div className="text-slate-500 select-none">Microsoft Windows [Version 10.0.19045.4206]</div>
                         <div className="text-slate-500 select-none mb-4">(c) SAR Industries Network. All rights reserved.</div>
                         
                         <div className="text-slate-300">
                           <span className="text-emerald-500">user@sar-platform</span>
                           <span className="text-slate-500">:</span>
                           <span className="text-indigo-400">~/projects/nexus-ai</span>
                           <span className="text-slate-500">$</span> init --verbose
                         </div>
                         <div className="text-slate-400 mb-4">System initialized. Ready for deployment commands.</div>

                         {deployLogs.map((log, i) => (
                           <div key={i} className={`flex gap-3 animate-fade-in ${
                             log.type === 'error' ? 'text-rose-400' : 
                             log.type === 'success' ? 'text-emerald-400' : 
                             log.type === 'warning' ? 'text-amber-400' : 'text-slate-300'
                           }`}>
                             <span className="text-slate-600 select-none shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                             <span>{log.message}</span>
                           </div>
                         ))}
                         
                         {isDeploying && (
                           <div className="animate-pulse text-indigo-400">_</div>
                         )}
                         <div ref={logsEndRef} />
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Storage & Database Settings */}
            {activeTab === 'storage' && (
              <div className="space-y-8 animate-fade-in">
                <div className="pb-6 border-b border-white/5 flex justify-between items-end">
                   <div>
                     <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                       <Database className="w-5 h-5 text-indigo-400" />
                       Cloud Storage & Database
                     </h3>
                     <p className="text-slate-400 text-sm">Manage database nodes, real-time sync, and cloud backups.</p>
                   </div>
                   <div className="text-right">
                     <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Database Status</p>
                     <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                        Operational
                     </div>
                   </div>
                </div>

                {/* Database Metrics */}
                <div className="grid grid-cols-3 gap-6">
                  <div className="bg-white/5 border border-white/5 rounded-2xl p-5">
                     <h4 className="text-slate-500 text-xs font-bold uppercase mb-2">Total Records</h4>
                     <p className="text-2xl font-bold text-white">8,492</p>
                     <div className="text-[10px] text-slate-500 mt-2">Agents, Logs, Messages</div>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-2xl p-5">
                     <h4 className="text-slate-500 text-xs font-bold uppercase mb-2">Storage Size</h4>
                     <p className="text-2xl font-bold text-white">42.5 MB</p>
                     <div className="text-[10px] text-slate-500 mt-2">Structured JSON Data</div>
                  </div>
                   <div className="bg-white/5 border border-white/5 rounded-2xl p-5">
                     <h4 className="text-slate-500 text-xs font-bold uppercase mb-2">Sync Latency</h4>
                     <p className="text-2xl font-bold text-white">12ms</p>
                     <div className="text-[10px] text-emerald-400 mt-2">Realtime Connected</div>
                  </div>
                </div>

                {/* Cloud Providers Grid */}
                <h4 className="text-white font-bold flex items-center gap-2 mt-4">
                  <Cloud className="w-4 h-4 text-indigo-400" />
                  Connect Storage Providers
                </h4>
                
                <div className="space-y-4">
                  {storageIntegrations.map((provider) => (
                    <div key={provider.id} className="group relative bg-[#0f172a] border border-white/5 rounded-xl p-5 hover:border-indigo-500/30 transition-all duration-300">
                       <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                             <div className={`
                                w-12 h-12 rounded-xl flex items-center justify-center border
                                ${provider.connected ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400' : 'bg-white/5 border-white/10 text-slate-500'}
                             `}>
                                {provider.id === 'google_drive' && <Globe className="w-6 h-6" />}
                                {provider.id === 'telegram' && <Send className="w-6 h-6" />}
                                {provider.id === 'terabox' && <HardDrive className="w-6 h-6" />}
                                {provider.id === 'mega' && <Cloud className="w-6 h-6" />}
                                {provider.id === 'pcloud' && <UploadCloud className="w-6 h-6" />}
                             </div>
                             <div>
                                <div className="flex items-center gap-2">
                                  <h4 className={`font-bold ${provider.connected ? 'text-white' : 'text-slate-400'}`}>{provider.name}</h4>
                                  {provider.connected && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                                </div>
                                <p className="text-xs text-slate-500">
                                   {provider.connected 
                                     ? `Connected as ${provider.username}` 
                                     : `Connect ${provider.name} for auto-backups`}
                                </p>
                             </div>
                          </div>
                          
                          <button 
                            onClick={() => toggleStorageConnection(provider.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border ${
                               provider.connected 
                                ? 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white' 
                                : 'bg-indigo-600 text-white border-transparent hover:bg-indigo-500 shadow-lg shadow-indigo-500/25'
                            }`}
                          >
                             {provider.connected ? 'Disconnect' : 'Connect'}
                          </button>
                       </div>

                       {provider.connected && (
                         <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between animate-fade-in">
                            <div className="flex-1 mr-8">
                               <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                  <span>Usage</span>
                                  <span>{provider.usedPercentage}% of {provider.quota}</span>
                               </div>
                               <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${provider.usedPercentage}%` }}></div>
                               </div>
                               {provider.lastBackup && (
                                 <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> Last Backup: {provider.lastBackup}
                                 </p>
                               )}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setFileBrowserProvider({ id: provider.id, name: provider.name })}
                                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-lg text-xs font-bold transition-colors flex items-center gap-2"
                              >
                                <FolderOpen className="w-3 h-3" />
                                Browse Files
                              </button>
                              <button 
                                onClick={() => handleBackup(provider.id)}
                                disabled={isBackingUp !== null}
                                className="px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs font-bold transition-colors flex items-center gap-2"
                              >
                                {isBackingUp === provider.id ? <RefreshCw className="w-3 h-3 animate-spin" /> : <UploadCloud className="w-3 h-3" />}
                                {isBackingUp === provider.id ? 'Backing Up...' : 'Backup Now'}
                              </button>
                            </div>
                         </div>
                       )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notifications Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-8 animate-fade-in">
                 <div className="pb-6 border-b border-white/5">
                    <h3 className="text-xl font-bold text-white mb-2">Notification Preferences</h3>
                    <p className="text-slate-400 text-sm">Choose how and when you want to be alerted.</p>
                 </div>

                 <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                       <div className="flex items-center gap-4">
                          <div className="p-2.5 bg-indigo-500/10 rounded-lg text-indigo-400">
                             <Mail className="w-5 h-5" />
                          </div>
                          <div>
                             <h4 className="text-white font-medium">Email Digest</h4>
                             <p className="text-xs text-slate-400">Receive a weekly summary of your campaign performance.</p>
                          </div>
                       </div>
                       <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" checked={notificationForm.emailDigest} onChange={(e) => setNotificationForm({...notificationForm, emailDigest: e.target.checked})} />
                          <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                       </label>
                    </div>
                 </div>
              </div>
            )}

             {/* Billing Settings */}
             {activeTab === 'billing' && (
              <div className="space-y-8 animate-fade-in">
                 <div className="pb-6 border-b border-white/5 flex justify-between items-center">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">Billing Plan</h3>
                      <p className="text-slate-400 text-sm">Manage subscription and payment methods.</p>
                    </div>
                    <span className="px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full text-xs font-bold text-white shadow-lg shadow-indigo-500/25">
                       ENTERPRISE
                    </span>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white relative overflow-hidden">
                       <div className="relative z-10">
                          <p className="text-indigo-200 text-xs font-semibold uppercase tracking-wider mb-4">Current Subscription</p>
                          <div className="flex items-baseline gap-1 mb-2">
                             <span className="text-3xl font-bold">Active</span>
                             <span className="text-indigo-200">/ Enterprise</span>
                          </div>
                          <p className="text-sm text-indigo-100 opacity-90 mb-6">SAR INDUSTRIES NETWORK</p>
                          <button className="w-full py-2.5 bg-white text-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-50 transition-colors">
                             Contact Support
                          </button>
                       </div>
                       <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                    </div>

                    <div className="glass-card rounded-2xl p-6 border border-white/5">
                       <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-emerald-400" />
                          Payment Method
                       </h4>
                       <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 mb-4">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-6 bg-[#0f172a] rounded border border-white/10 flex items-center justify-center">
                                <span className="text-[10px] font-bold text-slate-300">VISA</span>
                             </div>
                             <span className="text-sm text-slate-300">•••• 4242</span>
                          </div>
                          <span className="text-xs text-slate-500">Exp 12/28</span>
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <div className="space-y-8 animate-fade-in">
                 <div className="pb-6 border-b border-white/5">
                    <h3 className="text-xl font-bold text-white mb-2">Security</h3>
                    <p className="text-slate-400 text-sm">Protect your account and manage active sessions.</p>
                 </div>

                 <div className="space-y-4">
                    <h4 className="font-bold text-white">Active Sessions</h4>
                    <div className="space-y-3">
                       <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                          <div className="flex items-center gap-4">
                             <Laptop className="w-5 h-5 text-slate-400" />
                             <div>
                                <p className="text-sm font-medium text-white">MacBook Pro <span className="text-xs text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded ml-2">Current</span></p>
                                <p className="text-xs text-slate-500">Dhaka, Bangladesh • Chrome</p>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {/* Render File Browser Modal */}
            {fileBrowserProvider && (
              <FileBrowser 
                providerId={fileBrowserProvider.id} 
                providerName={fileBrowserProvider.name} 
                onClose={() => setFileBrowserProvider(null)} 
              />
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;