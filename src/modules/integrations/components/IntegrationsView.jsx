'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Lock,
  Plug,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import { useBusiness } from '@/providers/BusinessProvider';
import { FeatureHint } from '@/components/shared/FeatureHint';
import { APP_PLATFORMS, CONNECTOR_CATEGORIES } from '../connectors.config';
import { BrandLogo } from './BrandLogo';
import { ConnectorConfigModal } from './ConnectorConfigModal';
import { IntegrationConfigModal } from './IntegrationConfigModal';

const AI_CONNECTOR_IDS = new Set([
  'openai',
  'anthropic',
  'google_ai',
  'groq',
  'perplexity',
  'ollama',
]);

export function IntegrationsView() {
  const queryClient = useQueryClient();
  const { activeBusinessId } = useBusiness();

  const [viewMode, setViewMode] = useState('catalog'); // 'catalog' | 'app_dashboard'
  const [activeConnector, setActiveConnector] = useState(null);
  const [configModalConnector, setConfigModalConnector] = useState(null);

  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [platform, setPlatform] = useState('ecommerce');
  const [businessName, setBusinessName] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const { data: appsRes, isLoading } = useQuery({
    queryKey: ['integrations', 'apps'],
    queryFn: () => apiClient.get('/api/v1/integrations/apps'),
  });

  const { data: connectorsRes } = useQuery({
    queryKey: ['integrations', 'connectors'],
    queryFn: () => apiClient.get('/api/v1/integrations/connectors'),
  });

  const isOtpVerified = appsRes?.data?.verified ?? false;
  const connectedApps = appsRes?.data?.apps ?? [];
  const savedConnectors = connectorsRes?.data || {};

  const saveConnectorMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/api/v1/integrations/connectors', payload),
    onSuccess: () => {
      toast.success('Connector saved and active');
      queryClient.invalidateQueries({ queryKey: ['integrations', 'connectors'] });
      setActiveConnector(null);
    },
    onError: (err) => toast.error(err.message || 'Failed to save connector'),
  });

  const disconnectConnectorMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/api/v1/integrations/connectors?id=${id}`),
    onSuccess: () => {
      toast.success('Connector disconnected');
      queryClient.invalidateQueries({ queryKey: ['integrations', 'connectors'] });
      setActiveConnector(null);
    },
    onError: (err) => toast.error(err.message || 'Failed to disconnect'),
  });

  const createAppMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/api/v1/integrations/apps', payload),
    onSuccess: () => {
      toast.success('Business connected successfully');
      queryClient.invalidateQueries({ queryKey: ['integrations', 'apps'] });
      setConnectModalOpen(false);
      setBusinessName('');
      setWebhookUrl('');
      setPlatform('ecommerce');
    },
    onError: (err) => toast.error(err.message || 'Could not connect business'),
  });

  const deleteAppMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/api/v1/integrations/apps/${id}`),
    onSuccess: () => {
      toast.success('Business connection removed');
      queryClient.invalidateQueries({ queryKey: ['integrations', 'apps'] });
    },
    onError: (err) => toast.error(err.message || 'Could not remove business connection'),
  });

  function handleConfigureClick(item) {
    if (AI_CONNECTOR_IDS.has(item.id)) {
      setConfigModalConnector(item);
    } else {
      setActiveConnector(item);
    }
  }

  async function handleOpenCustomConnector() {
    if (isOtpVerified) {
      setViewMode('app_dashboard');
      return;
    }

    setSendingOtp(true);
    try {
      const res = await apiClient.post('/api/v1/auth/otp/send', {
        purpose: 'custom_connector',
      });
      setDevOtp(res.data.devOtp || '');
      setOtpCode('');
      setOtpModalOpen(true);
      toast.success(`OTP sent to ${res.data.sentTo}`);
    } catch (err) {
      toast.error(err.message || 'Failed to send OTP');
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleVerifyConnectorOtp(e) {
    e.preventDefault();
    setVerifyingOtp(true);
    try {
      await apiClient.post('/api/v1/auth/otp/verify', {
        purpose: 'custom_connector',
        code: otpCode.trim(),
      });
      toast.success('Verified! App Integration Dashboard unlocked.');
      setOtpModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['integrations', 'apps'] });
      setViewMode('app_dashboard');
    } catch (err) {
      toast.error(err.message || 'Invalid OTP');
    } finally {
      setVerifyingOtp(false);
    }
  }

  function copyText(id, value) {
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 1500);
  }

  // --- APP INTEGRATION DASHBOARD ---
  if (viewMode === 'app_dashboard') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => setViewMode('catalog')}
              className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Connectors
            </button>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                App Integration Dashboard
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-3 w-3" />
                OTP Verified
              </span>
              <FeatureHint
                id="app_integration_dashboard"
                title="Multi-Business Connections"
                description="Each connected app becomes a switchable business on your Nexa dashboard. You cannot remove the business you are currently working in."
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConnectModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-medium text-brand-fg shadow-xs transition hover:bg-brand-hover"
          >
            <Plus className="h-4 w-4" />
            Connect
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-brand" />
          </div>
        ) : connectedApps.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
            <Plug className="mx-auto h-8 w-8 text-zinc-400" />
            <h3 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              No businesses connected yet
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-xs text-zinc-500">
              Click Connect to link your E-Commerce store, SaaS app, or mobile app to Nexa.
            </p>
            <button
              type="button"
              onClick={() => setConnectModalOpen(true)}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-medium text-brand-fg hover:bg-brand-hover"
            >
              <Plus className="h-4 w-4" />
              Connect Application
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {connectedApps.map((app) => {
              const isCurrentBusiness = app.id === activeBusinessId;
              return (
                <div
                  key={app.id}
                  className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-soft-fg">
                        {app.platform.replace('_', ' ')}
                      </span>
                      <h3 className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {app.name}
                      </h3>
                      {app.webhookUrl && (
                        <p className="mt-0.5 text-xs text-zinc-500">{app.webhookUrl}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isCurrentBusiness || deleteAppMutation.isPending}
                      onClick={() => {
                        if (window.confirm(`Remove ${app.name} connection?`)) {
                          deleteAppMutation.mutate(app.id);
                        }
                      }}
                      title={
                        isCurrentBusiness
                          ? 'Switch to another business on Dashboard before removing this connection'
                          : 'Remove connection'
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-[11px] font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      {isCurrentBusiness ? (
                        <>
                          <Lock className="h-3 w-3" /> Active
                        </>
                      ) : (
                        <>
                          <Trash2 className="h-3 w-3" /> Remove
                        </>
                      )}
                    </button>
                  </div>

                  {app.apiKey && (
                    <div className="mt-4 space-y-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-900">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-1.5 text-zinc-500">
                          <KeyRound className="h-3.5 w-3.5" /> API Key
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(`${app.id}_key`, app.apiKey)}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-800 hover:text-brand dark:text-zinc-200"
                        >
                          {app.apiKey.slice(0, 18)}...
                          {copiedId === `${app.id}_key` ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Connect New Business Modal */}
        {connectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Connect New Business / App
                </h3>
                <button
                  type="button"
                  onClick={() => setConnectModalOpen(false)}
                  className="text-zinc-400 hover:text-zinc-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createAppMutation.mutate({
                    platform,
                    name: businessName,
                    webhookUrl,
                  });
                }}
                className="space-y-4"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Choose Platform *
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    {APP_PLATFORMS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Business / Application Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="My E-Commerce Store / SaaS Portal"
                    className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Webhook Callback URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://api.yourapp.com/webhooks/nexa"
                    className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={createAppMutation.isPending}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-medium text-brand-fg hover:bg-brand-hover disabled:opacity-60"
                >
                  {createAppMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Generate Keys &amp; Connect
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- MAIN CONNECTOR CATALOG ---
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Integrations &amp; Connectors
          </h2>
          <FeatureHint
            id="integrations_hub"
            title="Connect Your Stack"
            description="Plug in AI models, sync with Sheets/Excel/Power BI, or verify via Email OTP to connect multiple businesses to Nexa."
          />
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Organization-level connectors stay active across all your businesses in Nexa.
        </p>
      </div>

      {CONNECTOR_CATEGORIES.map((category) => (
        <section key={category.id} className="space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {category.title}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{category.description}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {category.items.map((item) => {
              const isConnected = Boolean(savedConnectors[item.id]);
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-brand/40 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <BrandLogo id={item.id} />
                        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {item.name}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-medium text-brand-soft-fg">
                        {item.badge}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-4">
                    {item.isCustomApp ? (
                      <button
                        type="button"
                        disabled={sendingOtp}
                        onClick={handleOpenCustomConnector}
                        className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-brand text-xs font-medium text-brand-fg transition hover:bg-brand-hover disabled:opacity-60"
                      >
                        {sendingOtp ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : isOtpVerified ? (
                          <Sparkles className="h-3.5 w-3.5" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                        {isOtpVerified ? 'Open App Integration Dashboard' : 'Connect with Application'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConfigureClick(item)}
                        className={`inline-flex h-8 w-full items-center justify-center rounded-lg border text-xs font-medium transition ${
                          isConnected
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {isConnected ? 'Connected · Manage' : 'Configure'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <p className="border-t border-zinc-200 pt-4 text-[11px] text-zinc-400 dark:border-zinc-800">
        All product names, logos, and brands are property of their respective owners. Use of these
        names, logos, and brands in Nexa does not imply endorsement or affiliation.
      </p>

      {/* Connector Config Modal (Non-AI Connectors) */}
      {activeConnector && (
        <ConnectorConfigModal
          connector={activeConnector}
          existingConfig={savedConnectors[activeConnector.id]}
          onClose={() => setActiveConnector(null)}
          onSave={(payload) => saveConnectorMutation.mutate(payload)}
          onDisconnect={(id) => disconnectConnectorMutation.mutate(id)}
          isSaving={saveConnectorMutation.isPending}
        />
      )}

      {/* AI Integration Config Modal (Model Fetcher + Ollama Manual Add) */}
      <IntegrationConfigModal
        isOpen={Boolean(configModalConnector)}
        onClose={() => setConfigModalConnector(null)}
        connector={configModalConnector}
        existingConfig={
          configModalConnector ? savedConnectors[configModalConnector.id] || null : null
        }
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['integrations', 'connectors'] });
          queryClient.invalidateQueries({ queryKey: ['ai', 'chats'] });
        }}
      />

      {/* Email OTP Gate Modal */}
      {otpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Verify Email OTP
              </h3>
              <button
                type="button"
                onClick={() => setOtpModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-500">
              Enter the 6-digit OTP sent to your account email to unlock the App Integration Dashboard.
            </p>

            {devOtp && (
              <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                Dev OTP: <strong className="font-mono tracking-widest">{devOtp}</strong>
              </div>
            )}

            <form onSubmit={handleVerifyConnectorOtp} className="mt-4 space-y-3">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="h-11 w-full rounded-lg border border-zinc-200 bg-white text-center font-mono text-lg tracking-[0.35em] text-zinc-900 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <button
                type="submit"
                disabled={verifyingOtp}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-medium text-brand-fg hover:bg-brand-hover disabled:opacity-60"
              >
                {verifyingOtp && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Verify &amp; Open Dashboard
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}