'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bot,
  Database,
  Loader2,
  MessageSquarePlus,
  Plug,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import { useBusiness } from '@/providers/BusinessProvider';
import { BrandLogo } from '@/modules/integrations/components/BrandLogo';
import { cn } from '@/lib/utils';

const KNOWN_AI_KEYS = ['openai', 'anthropic', 'google_ai', 'groq', 'perplexity', 'ollama'];

const PROVIDER_NAMES = {
  groq: 'Groq',
  ollama: 'Ollama (Local)',
  openai: 'OpenAI / ChatGPT',
  anthropic: 'Anthropic Claude',
  google_ai: 'Google Gemini',
  perplexity: 'Perplexity',
};

const QUICK_PROMPTS = [
  'Summarize my current sales pipeline and top priorities.',
  'Draft a warm follow-up email for my newest lead.',
  'Which pipeline stage needs the most attention right now?',
  'Suggest 3 ways to improve lead-to-customer conversion.',
];

function normalizeModelList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const result = [];

  for (const item of rawList) {
    const rawValue =
      typeof item === 'string'
        ? item
        : item?.id || item?.model || item?.value || item?.name || '';
    const cleaned = String(rawValue).trim();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
    }
  }

  return result;
}

function extractModelsFromResponse(res) {
  const candidates = [
    res?.data?.models,
    res?.models,
    res?.data?.data,
    res?.data?.availableModels,
    res?.availableModels,
  ];

  for (const candidate of candidates) {
    const normalized = normalizeModelList(candidate);
    if (normalized.length > 0) return normalized;
  }

  return [];
}

function resolveConnectorModel(cfg) {
  if (!cfg || typeof cfg !== 'object') return '';
  return String(
    cfg.defaultModel || cfg.model || cfg.selectedModel || cfg.modelName || ''
  ).trim();
}

export function AiChatView() {
  const queryClient = useQueryClient();
  const { activeBusiness } = useBusiness() || {};
  const bottomRef = useRef(null);

  const [activeChatId, setActiveChatId] = useState(null);
  const [providerChoice, setProviderChoice] = useState('');
  const [modelChoice, setModelChoice] = useState('');
  const [includeCrmContext, setIncludeCrmContext] = useState(true);
  const [pendingPrompt, setPendingPrompt] = useState(null);
  const [prompt, setPrompt] = useState('');

  const { data: connectorsRes, isLoading: loadingConnectors } = useQuery({
    queryKey: ['integrations', 'connectors'],
    queryFn: () => apiClient.get('/api/v1/integrations/connectors'),
  });

  const { data: chatsRes, isLoading: loadingChats } = useQuery({
    queryKey: ['ai', 'chats'],
    queryFn: () => apiClient.get('/api/v1/ai/chats'),
  });

  const savedConnectors = useMemo(() => {
    const raw = connectorsRes?.data?.connectors ?? connectorsRes?.data ?? {};
    return raw && typeof raw === 'object' ? raw : {};
  }, [connectorsRes?.data]);

  const chats = useMemo(() => {
    const rawChats = chatsRes?.data?.chats ?? chatsRes?.chats ?? [];
    return Array.isArray(rawChats) ? rawChats : [];
  }, [chatsRes?.data?.chats, chatsRes?.chats]);

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) || null,
    [chats, activeChatId]
  );

  const connectedProviders = useMemo(() => {
    return Object.keys(savedConnectors)
      .filter((id) => KNOWN_AI_KEYS.includes(id))
      .filter((id) => {
        const cfg = savedConnectors[id];
        if (!cfg || typeof cfg !== 'object') return false;
        if (id === 'ollama') return true;
        return Boolean(
          cfg.apiKey ||
            cfg.hasKey ||
            cfg.configured ||
            resolveConnectorModel(cfg) ||
            (Array.isArray(cfg.models) && cfg.models.length > 0)
        );
      })
      .map((id) => ({
        id,
        name: PROVIDER_NAMES[id] || id,
        config: savedConnectors[id],
      }));
  }, [savedConnectors]);

  const selectedProvider = connectedProviders.some((p) => p.id === providerChoice)
    ? providerChoice
    : connectedProviders[0]?.id || '';

  const activeConfig = selectedProvider ? savedConnectors[selectedProvider] : null;
  const isOllama = selectedProvider === 'ollama';

  const { data: remoteModelsRes, isFetching: loadingModels } = useQuery({
    queryKey: ['integrations', 'models', selectedProvider, activeConfig?.defaultModel],
    enabled: Boolean(selectedProvider) && !isOllama,
    staleTime: 5 * 60 * 1000,
    retry: false,
    queryFn: () =>
      apiClient.post('/api/v1/integrations/models', {
        connectorId: selectedProvider,
        ...(activeConfig?.apiKey ? { apiKey: activeConfig.apiKey } : {}),
      }),
  });

  const availableModels = useMemo(() => {
    if (!selectedProvider || !activeConfig) return [];

    const savedList = normalizeModelList(activeConfig.models);
    const savedDefault = resolveConnectorModel(activeConfig);
    const fetchedList = isOllama ? [] : extractModelsFromResponse(remoteModelsRes);

    const combined = normalizeModelList([
      ...fetchedList,
      ...savedList,
      ...(savedDefault ? [savedDefault] : []),
      ...(modelChoice ? [modelChoice] : []),
    ]);

    return combined;
  }, [selectedProvider, activeConfig, isOllama, remoteModelsRes, modelChoice]);

  const savedDefaultModel = resolveConnectorModel(activeConfig);

  const selectedModel = useMemo(() => {
    if (modelChoice && String(modelChoice).trim()) {
      return String(modelChoice).trim();
    }
    if (savedDefaultModel) {
      return savedDefaultModel;
    }
    return availableModels[0] || '';
  }, [modelChoice, savedDefaultModel, availableModels]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages?.length, pendingPrompt]);

  const sendMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/api/v1/ai/chats', payload),
    onSuccess: (response) => {
      const updatedChat = response?.data?.chat ?? response?.chat;
      if (updatedChat?.id) {
        setActiveChatId(updatedChat.id);
      }
      setPendingPrompt(null);
      queryClient.invalidateQueries({ queryKey: ['ai', 'chats'] });
    },
    onError: (err) => {
      setPendingPrompt(null);
      toast.error(err?.message || 'AI request failed');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/api/v1/ai/chats/${id}`),
    onSuccess: (_, deletedId) => {
      if (activeChatId === deletedId) setActiveChatId(null);
      queryClient.invalidateQueries({ queryKey: ['ai', 'chats'] });
      toast.success('Chat deleted');
    },
  });

  function handleSend(textOverride) {
    const content = (textOverride ?? prompt).trim();
    if (!content || sendMutation.isPending) return;

    if (!selectedProvider) {
      toast.error('Please select a connected AI provider first.');
      return;
    }

    const activeModelToSend =
      selectedModel ||
      availableModels[0] ||
      resolveConnectorModel(activeConfig) ||
      '';

    if (!activeModelToSend) {
      toast.error(
        `No model selected for ${PROVIDER_NAMES[selectedProvider] || selectedProvider}. Configure or fetch a model first.`
      );
      return;
    }

    setPrompt('');
    setPendingPrompt(content);

    sendMutation.mutate({
      chatId: activeChatId,
      connectorId: selectedProvider,
      provider: selectedProvider,
      model: activeModelToSend,
      message: content,
      includeCrmContext,
    });
  }

  if (loadingConnectors || loadingChats) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand" />
      </div>
    );
  }

  if (connectedProviders.length === 0) {
    return (
      <div className="mx-auto mt-12 max-w-md rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-fg">
          <Sparkles className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">
          No AI Models Connected Yet
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
          Configure an AI provider in Integrations to start chatting with your CRM data.
        </p>
        <Link
          href="/integrations"
          className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-medium text-brand-fg hover:bg-brand-hover"
        >
          <Plug className="h-3.5 w-3.5" />
          Go to Integrations
        </Link>
      </div>
    );
  }

  const canSubmit = Boolean(prompt.trim()) && !sendMutation.isPending;

  return (
    <div className="flex h-[calc(100vh-7.5rem)] overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/40 md:flex">
        <div className="border-b border-zinc-200 p-3 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setActiveChatId(null)}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand text-xs font-medium text-brand-fg transition hover:bg-brand-hover"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Chat
          </button>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {chats.length === 0 ? (
            <p className="px-2 py-8 text-center text-xs text-zinc-400">
              Your chat history will appear here.
            </p>
          ) : (
            chats.map((chat) => {
              const isSelected = chat.id === activeChatId;
              return (
                <div
                  key={chat.id}
                  onClick={() => {
                    setActiveChatId(chat.id);
                    if (connectedProviders.some((p) => p.id === chat.connectorId)) {
                      setProviderChoice(chat.connectorId);
                    }
                    if (chat.model) {
                      setModelChoice(chat.model);
                    }
                  }}
                  className={cn(
                    'group flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition',
                    isSelected
                      ? 'bg-brand-soft font-medium text-brand-soft-fg'
                      : 'text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-zinc-800/70'
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{chat.title}</p>
                    <p className="mt-0.5 text-[10px] opacity-70">
                      {PROVIDER_NAMES[chat.connectorId] || chat.connectorId} ·{' '}
                      {new Date(chat.updatedAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteMutation.mutate(chat.id);
                    }}
                    className="rounded p-1 text-zinc-400 opacity-0 transition hover:text-red-500 group-hover:opacity-100"
                    title="Delete chat"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-500">Connected AI:</span>
            <div className="flex items-center gap-1.5">
              {selectedProvider && <BrandLogo id={selectedProvider} />}
              <select
                value={selectedProvider}
                onChange={(e) => {
                  setProviderChoice(e.target.value);
                  setModelChoice('');
                }}
                className="h-8 rounded-lg border border-zinc-300 bg-white px-2.5 text-xs font-semibold text-zinc-900 shadow-2xs outline-none focus:border-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {connectedProviders.map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <Link href="/integrations" className="text-[11px] text-brand hover:underline">
              + Manage
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIncludeCrmContext((v) => !v)}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition',
              includeCrmContext
                ? 'border-brand/40 bg-brand-soft text-brand-soft-fg'
                : 'border-zinc-200 text-zinc-500 dark:border-zinc-800'
            )}
          >
            <Database className="h-3.5 w-3.5" />
            CRM Context: {includeCrmContext ? `ON (${activeBusiness?.name || 'Active'})` : 'OFF'}
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {!activeChat ? (
            <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-soft-fg">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Ask Nexa AI anything
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Active Provider:{' '}
                <strong>{PROVIDER_NAMES[selectedProvider] || selectedProvider}</strong> ·{' '}
                <span className="font-mono text-brand">
                  {selectedModel || 'Select a model'}
                </span>
              </p>

              <div className="mt-6 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-left text-xs text-zinc-700 transition hover:border-brand/40 hover:bg-brand-soft/40 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeChat.messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={cn('flex gap-3', isUser ? 'justify-end' : 'justify-start')}
                >
                  {!isUser && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-soft-fg">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}
                  <div
                    className={cn(
                      'max-w-[78%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-xs leading-relaxed',
                      isUser
                        ? 'bg-brand text-brand-fg'
                        : 'border border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
                    )}
                  >
                    {msg.content}
                  </div>
                  {isUser && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {pendingPrompt && (
            <div className="flex justify-end gap-3">
              <div className="max-w-[78%] whitespace-pre-wrap rounded-2xl bg-brand px-4 py-2.5 text-xs leading-relaxed text-brand-fg opacity-90">
                {pendingPrompt}
              </div>
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                <User className="h-4 w-4" />
              </div>
            </div>
          )}

          {sendMutation.isPending && (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin text-brand" />
              Thinking with {selectedModel}...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="border-t border-zinc-200 p-3 dark:border-zinc-800"
        >
          <div className="mx-auto flex max-w-4xl items-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5 pl-4 transition focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 dark:border-zinc-800 dark:bg-zinc-900">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`Ask with ${PROVIDER_NAMES[selectedProvider] || selectedProvider} (${selectedModel || 'Select model'})...`}
              className="h-9 flex-1 bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
            />

            <div className="flex items-center gap-1.5 border-l border-zinc-200 pl-2 dark:border-zinc-800">
              {loadingModels && availableModels.length === 0 ? (
                <div className="flex h-8 items-center gap-1 px-2 text-[11px] text-zinc-400">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Fetching...</span>
                </div>
              ) : availableModels.length > 0 ? (
                <select
                  value={selectedModel}
                  onChange={(e) => setModelChoice(e.target.value)}
                  aria-label="Select AI model"
                  className="h-8 max-w-[190px] truncate rounded-lg border border-zinc-300 bg-white px-2.5 text-[11px] font-semibold text-zinc-900 shadow-2xs outline-none focus:border-brand dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                >
                  {availableModels.map((m) => (
                    <option
                      key={m}
                      value={m}
                      className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100"
                    >
                      {m}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="px-2 text-[11px] text-zinc-400">No models</span>
              )}

              <button
                type="submit"
                disabled={!canSubmit}
                title="Send"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-fg transition hover:bg-brand-hover disabled:opacity-40"
              >
                {sendMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}