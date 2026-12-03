'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Server,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import { BrandLogo } from './BrandLogo';

const OLLAMA_DEFAULT_PRESETS = [
  'qwen2.5-coder:1.5b',
  'qwen2.5:1.5b',
  'qwen2.5:7b',
  'qwen3.5:2b',
  'qwen3.5:4b',
  'gemma3:1b',
  'llama3.2:3b',
  'llama3.2:1b',
  'deepseek-r1:1.5b',
  'mistral:7b',
];

const SELECT_CLASS =
  'h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 shadow-2xs outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100';

const OPTION_CLASS =
  'bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100 py-1.5';

export function IntegrationConfigModal({
  isOpen,
  onClose,
  connector,
  existingConfig,
  onSuccess,
}) {
  const isOllama = connector?.id === 'ollama';

  const [apiKey, setApiKey] = useState('');
  const [endpointUrl, setEndpointUrl] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [isDefault, setIsDefault] = useState(true);

  const [fetchedModels, setFetchedModels] = useState([]);
  const [isFetchingModels, setIsFetchingModels] = useState(false);

  const [ollamaCandidate, setOllamaCandidate] = useState(OLLAMA_DEFAULT_PRESETS[0]);
  const [customOllamaInput, setCustomOllamaInput] = useState('');
  const [ollamaList, setOllamaList] = useState([]);

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen && connector) {
      const config = existingConfig || {};
      const savedModel = config.defaultModel || config.model || '';

      setApiKey(config.apiKey || '');
      setEndpointUrl(config.endpointUrl || (isOllama ? 'http://localhost:11434' : ''));
      setSelectedModel(savedModel);
      setIsDefault(config.isDefault ?? true);
      setFetchedModels(Array.isArray(config.models) && !isOllama ? config.models : []);

      if (isOllama) {
        const initialOllama =
          Array.isArray(config.models) && config.models.length > 0
            ? config.models
            : savedModel
            ? [savedModel]
            : [OLLAMA_DEFAULT_PRESETS[0]];
        setOllamaList(initialOllama);
        setSelectedModel(savedModel || initialOllama[0] || OLLAMA_DEFAULT_PRESETS[0]);
      }
    }
  }, [isOpen, connector, existingConfig, isOllama]);

  if (!isOpen || !connector) return null;

  async function handleFetchModels() {
    if (isOllama) return;

    if (!apiKey.trim()) {
      toast.error(`Please enter your ${connector.name} API key first.`);
      return;
    }

    setIsFetchingModels(true);
    try {
      const res = await apiClient.post('/api/v1/integrations/models', {
        connectorId: connector.id,
        apiKey: apiKey.trim(),
        endpointUrl: endpointUrl.trim() || undefined,
      });

      const list = res?.data?.models || [];
      setFetchedModels(list);

      if (list.length > 0) {
        if (!list.includes(selectedModel)) {
          setSelectedModel(list[0]);
        }
        toast.success(`Loaded ${list.length} models for ${connector.name}`);
      } else {
        toast.warning('No compatible chat models found for this key.');
      }
    } catch (err) {
      toast.error(err?.message || `Failed to fetch models for ${connector.name}`);
    } finally {
      setIsFetchingModels(false);
    }
  }

  function handleAddOllamaModel() {
    const candidate = (customOllamaInput.trim() || ollamaCandidate).trim();
    if (!candidate) {
      toast.error('Select or type a model name first.');
      return;
    }

    if (!ollamaList.includes(candidate)) {
      const updated = [...ollamaList, candidate];
      setOllamaList(updated);
      setSelectedModel(candidate);
      setCustomOllamaInput('');
      toast.success(`Added "${candidate}"`);
    } else {
      setSelectedModel(candidate);
      toast.info(`"${candidate}" is already in your list`);
    }
  }

  function handleRemoveOllamaModel(modelToRemove) {
    const updated = ollamaList.filter((m) => m !== modelToRemove);
    setOllamaList(updated);
    if (selectedModel === modelToRemove) {
      setSelectedModel(updated[0] || '');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!isOllama && !apiKey.trim()) {
      toast.error('API key is required.');
      return;
    }

    if (isOllama && ollamaList.length === 0) {
      toast.error('Please add at least one Ollama model.');
      return;
    }

    const finalModel = selectedModel || (isOllama ? ollamaList[0] : fetchedModels[0]);
    if (!finalModel) {
      toast.error('Please select an active model.');
      return;
    }

    setIsSaving(true);
    try {
      await apiClient.post('/api/v1/integrations/connectors', {
        connectorId: connector.id,
        apiKey: isOllama ? undefined : apiKey.trim(),
        endpointUrl: endpointUrl.trim() || undefined,
        defaultModel: finalModel,
        model: finalModel,
        models: isOllama ? ollamaList : fetchedModels.length > 0 ? fetchedModels : undefined,
        isDefault,
      });

      toast.success(`${connector.name} integration saved!`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      toast.error(err?.message || 'Failed to save integration.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 p-5 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
              <BrandLogo id={connector.id} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Configure {connector.name}
              </h2>
              <p className="text-[11px] text-zinc-500">
                {isOllama
                  ? 'Local offline AI runner with custom models'
                  : 'Cloud inference API with dynamic model detection'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Plaintext API Key Input (No Masking) */}
          {!isOllama && (
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                <KeyRound className="h-3.5 w-3.5 text-brand" />
                API Key <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={`Enter ${connector.name} API Key`}
                spellCheck={false}
                autoComplete="off"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3.5 font-mono text-xs text-zinc-900 shadow-2xs outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          )}

          {/* Endpoint URL */}
          {(isOllama || connector.supportsEndpoint) && (
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                <Server className="h-3.5 w-3.5 text-brand" />
                Endpoint URL
              </label>
              <input
                type="url"
                value={endpointUrl}
                onChange={(e) => setEndpointUrl(e.target.value)}
                placeholder={isOllama ? 'http://localhost:11434' : 'https://api.example.com/v1'}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-xs text-zinc-900 shadow-2xs outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          )}

          {/* Model Selection */}
          {isOllama ? (
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Add Ollama Models Manually
                </label>
                <span className="text-[10px] text-zinc-400">Select preset or type custom</span>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={ollamaCandidate}
                  onChange={(e) => {
                    setOllamaCandidate(e.target.value);
                    setCustomOllamaInput('');
                  }}
                  className={SELECT_CLASS}
                >
                  {OLLAMA_DEFAULT_PRESETS.map((m) => (
                    <option key={m} value={m} className={OPTION_CLASS}>
                      {m}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleAddOllamaModel}
                  className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-brand px-3.5 text-xs font-semibold text-brand-fg shadow-2xs transition hover:bg-brand-hover"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customOllamaInput}
                  onChange={(e) => setCustomOllamaInput(e.target.value)}
                  placeholder="Or type custom (e.g. qwen3.5:2b)"
                  className="h-9 flex-1 rounded-xl border border-zinc-200 bg-white px-3 text-xs text-zinc-900 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <button
                  type="button"
                  onClick={handleAddOllamaModel}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Custom
                </button>
              </div>

              <div className="pt-1">
                <p className="mb-2 text-[11px] font-semibold text-zinc-500">
                  Configured Models ({ollamaList.length}): Click to make default
                </p>
                {ollamaList.length === 0 ? (
                  <p className="text-[11px] italic text-zinc-400">No models added yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {ollamaList.map((m) => {
                      const isActive = selectedModel === m;
                      return (
                        <div
                          key={m}
                          onClick={() => setSelectedModel(m)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            isActive
                              ? 'border-brand bg-brand-soft text-brand-soft-fg ring-1 ring-brand/40'
                              : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200'
                          }`}
                        >
                          {isActive && <Check className="h-3 w-3 text-brand" />}
                          <span>{m}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveOllamaModel(m);
                            }}
                            className="text-zinc-400 hover:text-red-500 dark:hover:text-red-400"
                            title="Remove model"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Select Model for {connector.name}
                </label>
                <button
                  type="button"
                  onClick={handleFetchModels}
                  disabled={isFetchingModels || !apiKey.trim()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand transition hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isFetchingModels ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  Fetch Models for this Key
                </button>
              </div>

              {fetchedModels.length > 0 ? (
                <div className="space-y-1">
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    {fetchedModels.map((m) => (
                      <option key={m} value={m} className={OPTION_CLASS}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400">
                    ✓ {fetchedModels.length} models verified from {connector.name}
                  </p>
                </div>
              ) : (
                <input
                  type="text"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  placeholder="Enter API key and click 'Fetch Models for this Key'"
                  className={SELECT_CLASS}
                />
              )}
            </div>
          )}

          <label className="flex items-center gap-2 pt-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-brand focus:ring-brand dark:border-zinc-700"
            />
            Set as default AI assistant model
          </label>

          <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="h-9 rounded-xl border border-zinc-200 px-4 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-semibold text-brand-fg shadow-2xs transition hover:bg-brand-hover disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}