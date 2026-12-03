'use client';

import { useState } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const DEFAULT_MODELS = {
  openai: 'gpt-4o-mini',
  anthropic: 'claude-3-5-sonnet-latest',
  google_ai: 'gemini-2.5-flash',
  groq: 'llama-3.3-70b-versatile',
  perplexity: 'sonar-pro',
  ollama: 'qwen2.5-coder:1.5b',
};

const BI_CONNECTORS = ['google_sheets', 'ms_excel', 'power_bi', 'libreoffice_cloud'];

export function ConnectorConfigModal({
  connector,
  existingConfig,
  onClose,
  onSave,
  onDisconnect,
  isSaving,
}) {
  const isBi = BI_CONNECTORS.includes(connector.id);
  const isOllama = connector.id === 'ollama';

  const [apiKey, setApiKey] = useState('');
  const [endpointUrl, setEndpointUrl] = useState(
    existingConfig?.endpointUrl || (isOllama ? 'http://localhost:11434' : '')
  );
  const [modelOrTarget, setModelOrTarget] = useState(
    existingConfig?.modelOrTarget || DEFAULT_MODELS[connector.id] || ''
  );
  const [syncMode, setSyncMode] = useState(existingConfig?.syncMode || 'realtime');

  const inputClass =
    'h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandLogo id={connector.id} />
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Configure {connector.name}
              </h3>
              <p className="text-[11px] text-zinc-500">
                {existingConfig ? 'Update or disconnect integration' : 'Connect to Nexa'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-zinc-400 hover:text-zinc-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              connectorId: connector.id,
              apiKey,
              endpointUrl,
              modelOrTarget,
              syncMode,
            });
          }}
          className="space-y-4"
        >
          {!isOllama && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {isBi ? 'API Token / OAuth Webhook Key' : 'API Key *'}
              </label>
              <input
                type="password"
                required={!isBi && !existingConfig?.hasApiKey}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={
                  existingConfig?.hasApiKey
                    ? `Saved (${existingConfig.apiKey}) — leave blank to keep`
                    : 'Paste your key here'
                }
                className={inputClass}
              />
            </div>
          )}

          {(isOllama || isBi) && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {isOllama ? 'Ollama Server URL *' : 'Spreadsheet / Dataset / Webhook URL *'}
              </label>
              <input
                type="url"
                required
                value={endpointUrl}
                onChange={(e) => setEndpointUrl(e.target.value)}
                placeholder={
                  isOllama
                    ? 'http://localhost:11434'
                    : 'https://docs.google.com/spreadsheets/d/...'
                }
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {isBi ? 'Target Sheet / Table Name' : 'Default Model Name'}
            </label>
            <input
              type="text"
              value={modelOrTarget}
              onChange={(e) => setModelOrTarget(e.target.value)}
              placeholder={isBi ? 'Nexa_Leads_Sync' : 'e.g. gpt-4o-mini'}
              className={inputClass}
            />
          </div>

          {isBi && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Sync Frequency
              </label>
              <select
                value={syncMode}
                onChange={(e) => setSyncMode(e.target.value)}
                className={inputClass}
              >
                <option value="realtime">Real-time (on lead/deal change)</option>
                <option value="hourly">Hourly batch sync</option>
                <option value="manual">Manual export only</option>
              </select>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            {existingConfig ? (
              <button
                type="button"
                onClick={() => onDisconnect(connector.id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Disconnect
              </button>
            ) : (
              <div />
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-medium text-brand-fg hover:bg-brand-hover disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {existingConfig ? 'Update Connection' : 'Save & Connect'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}