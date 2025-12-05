import React from 'react';

export type View = 'dashboard' | 'content-studio' | 'campaign-planner' | 'chat-assistant' | 'ai-engine' | 'settings' | 'business-manager' | 'user-management' | 'revenue-billing';

export interface KPI {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: React.ReactNode;
}

export interface ContentRequest {
  topic: string;
  tone: string;
  platform: 'facebook' | 'instagram' | 'whatsapp' | 'messenger';
  audience: string;
  length: 'short' | 'medium' | 'long';
  includeEmojis: boolean;
  includeHashtags: boolean;
}

export interface CampaignRequest {
  productName: string;
  goal: string;
  budget: string;
  targetAudience: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface NavItem {
  id: View;
  label: string;
  icon: React.ElementType;
}

export interface ProjectedMetric {
  label: string;
  value: string;
  trend: string;
}

export interface BudgetAllocation {
  channel: string;
  percentage: number;
}

export interface CampaignStrategyResult {
  content: string;
  metrics: ProjectedMetric[];
  allocation: BudgetAllocation[];
}

export interface TokenMetrics {
  totalInputTokens: number;
  totalOutputTokens: number;
  costIncurred: number;
  monthlyLimit: number;
}

export interface FinancialModel {
  pricingModel: 'markup' | 'subscription' | 'tiered';
  baseCostPer1k: number;
  clientPricePer1k: number;
  totalRevenue: number;
  profitMargin: number;
}

// New Types for Multi-Model Support
export type ModelProvider = 'google' | 'openai' | 'anthropic' | 'mistral' | 'hybrid';

export interface HybridRule {
  id: string;
  condition: 'complexity' | 'token_count' | 'keyword_match';
  operator: '>' | '<' | 'contains';
  value: string | number;
  targetModel: string;
}

export interface HybridConfig {
  defaultModel: string;
  fallbackModel: string;
  temperature: number;
  rules: HybridRule[];
}

export interface AgentConfig {
  id: string;
  name: string;
  role: string;
  description: string;
  status: 'active' | 'deploying' | 'paused' | 'validating' | 'error';
  accessLevel: 'admin' | 'editor' | 'viewer';
  capabilities: string[];
  permissions: string[];
  systemInstruction: string;
  avatar: string;
  // Advanced Features
  provider: ModelProvider; // New field
  modelId: string;
  hybridConfig?: HybridConfig; // New field
  apiKey?: string; // Optional custom key
  connectionStatus: 'connected' | 'disconnected' | 'invalid';
  tokenMetrics: TokenMetrics;
  financials: FinancialModel;
}

export interface IntegrationAsset {
  id: string;
  name: string;
  type: 'page' | 'ad_account' | 'pixel' | 'dataset' | 'bot';
  status: 'active' | 'restricted' | 'pending';
}

export interface PlatformIntegration {
  id: string;
  name: string;
  provider: 'meta' | 'google' | 'linkedin' | 'tiktok' | 'telegram';
  icon: React.ElementType;
  status: 'connected' | 'disconnected' | 'error';
  connectedAt?: Date;
  assets: IntegrationAsset[];
  permissions: string[];
}

export type StorageProviderType = 'google_drive' | 'terabox' | 'mega' | 'pcloud' | 'telegram';

export interface StorageIntegration {
  id: StorageProviderType;
  name: string;
  connected: boolean;
  username?: string;
  quota: string;
  usedPercentage: number;
  lastBackup?: string;
}

// Hosting & Domain Types
export type HostingProviderType = 'vercel' | 'netlify' | 'render' | 'github_pages' | 'firebase';

export interface HostingIntegration {
  id: HostingProviderType;
  name: string;
  connected: boolean;
  autoDeploy: boolean;
  lastDeployment?: string;
  status: 'idle' | 'building' | 'deploying' | 'live' | 'error';
  liveUrl?: string;
}

export interface DomainConfig {
  domain: string;
  status: 'unconfigured' | 'pending' | 'active' | 'error';
  dnsRecords?: { type: string; name: string; value: string }[];
}

export interface DeploymentLog {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface AccountProfile {
  name: string;
  email: string;
  role: string;
  bio: string;
  language: string;
  timezone: string;
}

// User Management Types
export type UserRole = 'admin' | 'manager' | 'editor' | 'viewer';
export type UserStatus = 'active' | 'suspended' | 'pending';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar: string;
  lastActive: string;
  assignedAgents: string[]; // Array of Agent IDs
}

// Billing & Revenue Types
export interface Transaction {
  id: string;
  type: 'credit' | 'debit';
  category: 'deposit' | 'withdrawal' | 'subscription' | 'api_usage' | 'service_fee';
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed';
  date: string;
  description: string;
}

export interface Wallet {
  balance: number;
  currency: string;
  transactions: Transaction[];
}

export interface ApiKeyDefinition {
  id: string;
  name: string;
  prefix: string;
  status: 'active' | 'revoked' | 'limited';
  rateLimit: {
    requestsPerMinute: number;
    tokensPerMinute: number;
  };
  usage: {
    totalRequests: number;
    totalTokens: number;
    cost: number;
  };
  createdAt: string;
  lastUsed?: string;
  scope: 'internal' | 'external';
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  tokenAllowance: number;
  overageRate: number; // per 1k tokens
  features: string[];
  activeSubscribers: number;
}

// Props Interfaces for Components requiring Shared State
export interface DashboardProps {
  agents: AgentConfig[];
  integrations: PlatformIntegration[];
}

export interface AiEngineBuilderProps {
  agents: AgentConfig[];
  setAgents: React.Dispatch<React.SetStateAction<AgentConfig[]>>;
}

export interface BusinessManagerProps {
  integrations: PlatformIntegration[];
  setIntegrations: React.Dispatch<React.SetStateAction<PlatformIntegration[]>>;
}

export interface UserManagementProps {
  agents: AgentConfig[]; // Needed for allocation
}

export interface RevenueBillingProps {
}