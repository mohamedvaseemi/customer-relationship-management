import { AppError } from '@/server/http/errors';

export const AI_CONNECTOR_IDS = [
  'openai',
  'anthropic',
  'google_ai',
  'groq',
  'perplexity',
  'ollama',
];

function resolveChatCompletionsUrl(connectorId, endpointUrl) {
  const defaultUrls = {
    groq: 'https://api.groq.com/openai/v1/chat/completions',
    openai: 'https://api.openai.com/v1/chat/completions',
    perplexity: 'https://api.perplexity.ai/chat/completions',
  };

  if (!endpointUrl) return defaultUrls[connectorId];

  const clean = endpointUrl.trim().replace(/\/+$/, '');
  if (clean.endsWith('/chat/completions')) return clean;
  return `${clean}/chat/completions`;
}

export async function generateAiReply({
  connectorId,
  apiKey,
  endpointUrl,
  model,
  messages = [],
  systemPrompt,
}) {
  if (!model || !String(model).trim()) {
    throw new AppError(`No model selected for ${connectorId}`, 400);
  }

  const cleanModel = String(model).trim().replace(/^models\//, '');
  const formattedMessages = [
    ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
    ...messages.map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || ''),
    })),
  ];

  // 1. OpenAI-compatible cloud providers (Groq, OpenAI, Perplexity)
  if (connectorId === 'groq' || connectorId === 'openai' || connectorId === 'perplexity') {
    if (!apiKey) throw new AppError(`${connectorId} API key is missing`, 400);

    const url = resolveChatCompletionsUrl(connectorId, endpointUrl);

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: cleanModel,
        messages: formattedMessages,
        temperature: 0.4,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new AppError(
        `${connectorId} (${cleanModel}) error ${res.status}: ${data?.error?.message || res.statusText}`,
        res.status === 404 ? 400 : res.status
      );
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) throw new AppError(`Empty response from ${connectorId}`, 502);
    return reply;
  }

  // 2. Google Gemini
  if (connectorId === 'google_ai') {
    if (!apiKey) throw new AppError('Google AI API key is missing', 400);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      cleanModel
    )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '') }],
    }));

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(systemPrompt
          ? { systemInstruction: { parts: [{ text: systemPrompt }] } }
          : {}),
        contents,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new AppError(
        `Gemini (${cleanModel}) error ${res.status}: ${data?.error?.message || res.statusText}`,
        res.status === 404 ? 400 : res.status
      );
    }

    const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('');
    if (!reply) throw new AppError('Empty response from Gemini', 502);
    return reply;
  }

  // 3. Anthropic Claude
  if (connectorId === 'anthropic') {
    if (!apiKey) throw new AppError('Anthropic API key is missing', 400);

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey.trim(),
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: cleanModel,
        max_tokens: 1024,
        ...(systemPrompt ? { system: systemPrompt } : {}),
        messages: messages.map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content || ''),
        })),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new AppError(
        `Anthropic (${cleanModel}) error ${res.status}: ${data?.error?.message || res.statusText}`,
        res.status === 404 ? 400 : res.status
      );
    }

    const reply = data?.content?.map((c) => c.text).join('');
    if (!reply) throw new AppError('Empty response from Anthropic', 502);
    return reply;
  }

  // 4. Local Ollama
  if (connectorId === 'ollama') {
    const base = (endpointUrl || 'http://127.0.0.1:11434')
      .trim()
      .replace(/\/+$/, '')
      .replace(/\/api\/(chat|generate|tags)$/, '');

    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: cleanModel,
        messages: formattedMessages,
        stream: false,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const hint =
        res.status === 404
          ? `Model "${cleanModel}" is not installed in Ollama. Run: ollama pull ${cleanModel}`
          : data?.error || res.statusText;
      throw new AppError(`Ollama error (${res.status}): ${hint}`, 400);
    }

    const reply = data?.message?.content;
    if (!reply) throw new AppError('Empty response from Ollama', 502);
    return reply;
  }

  throw new AppError(`Unsupported AI connector: ${connectorId}`, 400);
}

export async function runAiCompletion(params = {}) {
  const {
    connectorId,
    provider,
    config = {},
    apiKey,
    endpointUrl,
    baseUrl,
    model,
    messages = [],
    systemPrompt,
  } = params;

  return generateAiReply({
    connectorId: connectorId || provider,
    apiKey: apiKey ?? config.apiKey ?? config.key,
    endpointUrl: endpointUrl ?? baseUrl ?? config.endpointUrl ?? config.baseUrl ?? config.url,
    model: model || config.defaultModel || config.model || config.modelOrTarget,
    messages,
    systemPrompt,
  });
}