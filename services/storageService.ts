import { AgentConfig, PlatformIntegration, StorageIntegration, StorageProviderType, HostingIntegration, DomainConfig, AccountProfile, User, Wallet, ApiKeyDefinition, SubscriptionPlan } from '../types';

const KEYS = {
  AGENTS: 'nexus_agents_v1',
  INTEGRATIONS: 'nexus_integrations_v1',
  STORAGE_CONFIG: 'nexus_storage_config_v1',
  HOSTING_CONFIG: 'nexus_hosting_config_v1',
  DOMAIN_CONFIG: 'nexus_domain_config_v1',
  ACCOUNT_PROFILE: 'nexus_account_profile_v1',
  USERS: 'nexus_users_v1',
  WALLET: 'nexus_wallet_v1',
  API_KEYS: 'nexus_api_keys_v1',
  PLANS: 'nexus_plans_v1'
};

export const initialAgents: AgentConfig[] = [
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
    provider: 'google',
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
    provider: 'hybrid',
    modelId: 'hybrid-router-v1',
    hybridConfig: {
      defaultModel: 'gemini-2.5-flash',
      fallbackModel: 'gemini-2.5-flash-lite',
      temperature: 0.7,
      rules: [
        { id: 'r1', condition: 'complexity', operator: '>', value: 8, targetModel: 'gemini-3-pro-preview' },
        { id: 'r2', condition: 'token_count', operator: '<', value: 1000, targetModel: 'gemini-2.5-flash' }
      ]
    },
    connectionStatus: 'disconnected',
    tokenMetrics: { totalInputTokens: 50000, totalOutputTokens: 120000, costIncurred: 12.50, monthlyLimit: 500000 },
    financials: { pricingModel: 'subscription', baseCostPer1k: 0.002, clientPricePer1k: 0.01, totalRevenue: 150.00, profitMargin: 90 }
  }
];

export const initialIntegrations: PlatformIntegration[] = [
  {
    id: 'meta-1',
    name: 'Meta Business Suite',
    provider: 'meta',
    icon: null as any, // Hydrated in App.tsx
    status: 'disconnected',
    assets: [],
    permissions: ['public_profile', 'pages_show_list', 'ads_management', 'leads_retrieval']
  },
  {
    id: 'google-1',
    name: 'Google Ads Manager',
    provider: 'google',
    icon: null as any,
    status: 'disconnected',
    assets: [],
    permissions: ['adwords', 'analytics.readonly']
  },
  {
    id: 'linkedin-1',
    name: 'LinkedIn Campaign Manager',
    provider: 'linkedin',
    icon: null as any,
    status: 'disconnected',
    assets: [],
    permissions: ['r_ads', 'r_organization_social']
  },
  {
    id: 'telegram-1',
    name: 'Telegram Bot API',
    provider: 'telegram',
    icon: null as any,
    status: 'disconnected',
    assets: [],
    permissions: ['bot_command', 'push_messages', 'read_channels']
  }
];

const initialStorageConfig: StorageIntegration[] = [
  { id: 'google_drive', name: 'Google Drive', connected: false, quota: '15 GB', usedPercentage: 0 },
  { id: 'telegram', name: 'Telegram Cloud', connected: false, quota: 'Unlimited', usedPercentage: 0 },
  { id: 'terabox', name: 'TeraBox', connected: false, quota: '1024 GB', usedPercentage: 0 },
  { id: 'mega', name: 'MEGA', connected: false, quota: '20 GB', usedPercentage: 0 },
  { id: 'pcloud', name: 'pCloud', connected: false, quota: '10 GB', usedPercentage: 0 },
];

const initialHostingConfig: HostingIntegration[] = [
  { id: 'vercel', name: 'Vercel', connected: false, autoDeploy: true, status: 'idle' },
  { id: 'netlify', name: 'Netlify', connected: false, autoDeploy: false, status: 'idle' },
  { id: 'render', name: 'Render', connected: false, autoDeploy: false, status: 'idle' },
  { id: 'github_pages', name: 'GitHub Pages', connected: false, autoDeploy: false, status: 'idle' },
  { id: 'firebase', name: 'Firebase', connected: false, autoDeploy: false, status: 'idle' },
];

const initialDomainConfig: DomainConfig = {
  domain: '',
  status: 'unconfigured'
};

const initialAccountProfile: AccountProfile = {
  name: 'Saiful Alam Rafi',
  email: 'sarindustriesltd@gmail.com',
  role: 'CEO/Founder',
  bio: 'Founder of SAR INDUSTRIES NETWORK. Leading digital transformation and AI adoption strategies in Bangladesh and beyond.',
  language: 'English (US)',
  timezone: 'UTC+06:00 (Dhaka)'
};

const initialUsers: User[] = [
  { 
    id: 'u1', 
    name: 'Saiful Alam Rafi', 
    email: 'sarindustriesltd@gmail.com', 
    role: 'admin', 
    status: 'active', 
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rafi',
    lastActive: 'Just now', 
    assignedAgents: ['1', '2'] 
  },
  { 
    id: 'u2', 
    name: 'Sarah Connor', 
    email: 'sarah.c@nexus.ai', 
    role: 'manager', 
    status: 'active', 
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    lastActive: '2 hours ago', 
    assignedAgents: ['1'] 
  },
  { 
    id: 'u3', 
    name: 'John Smith', 
    email: 'john.dev@nexus.ai', 
    role: 'editor', 
    status: 'pending', 
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    lastActive: 'Never', 
    assignedAgents: [] 
  }
];

const initialWallet: Wallet = {
  balance: 12450.00,
  currency: 'USD',
  transactions: [
    { id: 'tx1', type: 'credit', category: 'subscription', amount: 299.00, currency: 'USD', status: 'completed', date: '2023-10-25T10:30:00Z', description: 'Enterprise Plan - October' },
    { id: 'tx2', type: 'debit', category: 'api_usage', amount: 14.50, currency: 'USD', status: 'completed', date: '2023-10-24T14:15:00Z', description: 'Google Gemini API Usage' },
    { id: 'tx3', type: 'credit', category: 'deposit', amount: 5000.00, currency: 'USD', status: 'completed', date: '2023-10-20T09:00:00Z', description: 'Wallet Top-up (Stripe)' },
    { id: 'tx4', type: 'debit', category: 'service_fee', amount: 49.00, currency: 'USD', status: 'completed', date: '2023-10-18T12:00:00Z', description: 'Hosting Fee (Vercel)' },
  ]
};

const initialApiKeys: ApiKeyDefinition[] = [
  { 
    id: 'k1', name: 'Production Backend', prefix: 'sk-prod', status: 'active', 
    rateLimit: { requestsPerMinute: 600, tokensPerMinute: 100000 },
    usage: { totalRequests: 45200, totalTokens: 12500000, cost: 125.00 },
    createdAt: '2023-09-01T00:00:00Z', scope: 'internal'
  },
  { 
    id: 'k2', name: 'Client Widget A', prefix: 'sk-clnt', status: 'limited', 
    rateLimit: { requestsPerMinute: 60, tokensPerMinute: 10000 },
    usage: { totalRequests: 1200, totalTokens: 45000, cost: 0.45 },
    createdAt: '2023-10-10T00:00:00Z', scope: 'external'
  }
];

const initialPlans: SubscriptionPlan[] = [
  { 
    id: 'p1', name: 'Starter', price: 49, interval: 'monthly', tokenAllowance: 100000, overageRate: 0.002, activeSubscribers: 14,
    features: ['Access to Flash Models', 'Basic Analytics', 'Email Support']
  },
  { 
    id: 'p2', name: 'Professional', price: 199, interval: 'monthly', tokenAllowance: 1000000, overageRate: 0.0015, activeSubscribers: 8,
    features: ['Access to Pro Models', 'Advanced Analytics', 'Priority Support', 'API Access']
  },
  { 
    id: 'p3', name: 'Enterprise', price: 999, interval: 'monthly', tokenAllowance: 10000000, overageRate: 0.001, activeSubscribers: 2,
    features: ['Custom Model Tuning', 'Dedicated Account Manager', 'SLA', 'On-premise Deployment']
  }
];

export const storageService = {
  loadAgents: (fallback: AgentConfig[]): AgentConfig[] => {
    if (typeof window === 'undefined') return fallback;
    try {
      const stored = localStorage.getItem(KEYS.AGENTS);
      return stored ? JSON.parse(stored) : fallback;
    } catch (e) {
      console.warn('Failed to load agents:', e);
      return fallback;
    }
  },

  saveAgents: (agents: AgentConfig[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.AGENTS, JSON.stringify(agents));
    } catch (e) {
      console.warn('Failed to save agents:', e);
    }
  },

  loadIntegrations: (fallback: PlatformIntegration[]): PlatformIntegration[] => {
    if (typeof window === 'undefined') return fallback;
    try {
      const stored = localStorage.getItem(KEYS.INTEGRATIONS);
      return stored ? JSON.parse(stored) : fallback;
    } catch (e) {
      console.warn('Failed to load integrations:', e);
      return fallback;
    }
  },

  saveIntegrations: (integrations: PlatformIntegration[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.INTEGRATIONS, JSON.stringify(integrations));
    } catch (e) {
      console.warn('Failed to save integrations:', e);
    }
  },

  loadStorageConfig: (): StorageIntegration[] => {
    if (typeof window === 'undefined') return initialStorageConfig;
    try {
      const stored = localStorage.getItem(KEYS.STORAGE_CONFIG);
      return stored ? JSON.parse(stored) : initialStorageConfig;
    } catch (e) {
      return initialStorageConfig;
    }
  },

  saveStorageConfig: (config: StorageIntegration[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.STORAGE_CONFIG, JSON.stringify(config));
    } catch (e) {
      console.warn('Failed to save storage config:', e);
    }
  },

  loadHostingConfig: (): HostingIntegration[] => {
    if (typeof window === 'undefined') return initialHostingConfig;
    try {
      const stored = localStorage.getItem(KEYS.HOSTING_CONFIG);
      return stored ? JSON.parse(stored) : initialHostingConfig;
    } catch (e) {
      return initialHostingConfig;
    }
  },

  saveHostingConfig: (config: HostingIntegration[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.HOSTING_CONFIG, JSON.stringify(config));
    } catch (e) {
      console.warn('Failed to save hosting config:', e);
    }
  },

  loadDomainConfig: (): DomainConfig => {
    if (typeof window === 'undefined') return initialDomainConfig;
    try {
      const stored = localStorage.getItem(KEYS.DOMAIN_CONFIG);
      return stored ? JSON.parse(stored) : initialDomainConfig;
    } catch (e) {
      return initialDomainConfig;
    }
  },

  saveDomainConfig: (config: DomainConfig) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.DOMAIN_CONFIG, JSON.stringify(config));
    } catch (e) {
      console.warn('Failed to save domain config:', e);
    }
  },

  loadAccountProfile: (): AccountProfile => {
    if (typeof window === 'undefined') return initialAccountProfile;
    try {
      const stored = localStorage.getItem(KEYS.ACCOUNT_PROFILE);
      return stored ? JSON.parse(stored) : initialAccountProfile;
    } catch (e) {
      return initialAccountProfile;
    }
  },

  saveAccountProfile: (profile: AccountProfile) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.ACCOUNT_PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.warn('Failed to save account profile:', e);
    }
  },
  
  loadUsers: (): User[] => {
    if (typeof window === 'undefined') return initialUsers;
    try {
      const stored = localStorage.getItem(KEYS.USERS);
      return stored ? JSON.parse(stored) : initialUsers;
    } catch (e) {
      return initialUsers;
    }
  },

  saveUsers: (users: User[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    } catch (e) {
      console.warn('Failed to save users:', e);
    }
  },

  loadWallet: (): Wallet => {
    if (typeof window === 'undefined') return initialWallet;
    try {
      const stored = localStorage.getItem(KEYS.WALLET);
      return stored ? JSON.parse(stored) : initialWallet;
    } catch (e) {
      return initialWallet;
    }
  },

  saveWallet: (wallet: Wallet) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.WALLET, JSON.stringify(wallet));
    } catch (e) {
      console.warn('Failed to save wallet:', e);
    }
  },

  loadApiKeys: (): ApiKeyDefinition[] => {
    if (typeof window === 'undefined') return initialApiKeys;
    try {
      const stored = localStorage.getItem(KEYS.API_KEYS);
      return stored ? JSON.parse(stored) : initialApiKeys;
    } catch (e) {
      return initialApiKeys;
    }
  },

  saveApiKeys: (keys: ApiKeyDefinition[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.API_KEYS, JSON.stringify(keys));
    } catch (e) {
      console.warn('Failed to save api keys:', e);
    }
  },

  loadPlans: (): SubscriptionPlan[] => {
    if (typeof window === 'undefined') return initialPlans;
    try {
      const stored = localStorage.getItem(KEYS.PLANS);
      return stored ? JSON.parse(stored) : initialPlans;
    } catch (e) {
      return initialPlans;
    }
  },

  savePlans: (plans: SubscriptionPlan[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.PLANS, JSON.stringify(plans));
    } catch (e) {
      console.warn('Failed to save plans:', e);
    }
  },

  triggerBackup: async (providerId: StorageProviderType): Promise<{ success: boolean; timestamp: string }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          timestamp: new Date().toLocaleString()
        });
      }, 2500);
    });
  }
};