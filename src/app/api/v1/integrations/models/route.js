import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { AppError } from '@/server/http/errors';
import { prisma } from '@/db/prisma';

const fetchModelsSchema = z.object({
  connectorId: z.enum(['openai', 'anthropic', 'google_ai', 'groq', 'perplexity', 'ollama']),
  apiKey: z.string().trim().optional(),
  endpointUrl: z.string().trim().optional(),
});

function assertValidAsciiKey(key, label = 'API Key') {
  if (!key || !key.trim()) {
    throw new AppError(`${label} is required`, 400);
  }
  const clean = key.trim();
  // Reject masked bullets (• = 8226), ellipses (… = 8230), or any non-ASCII char (> 127)
  if (/[^\x20-\x7E]/.test(clean) || clean.includes('•') || clean.includes('…')) {
    throw new AppError(
      `${label} contains invalid or masked characters. Paste the real raw API key and save again.`,
      400
    );
  }
  return clean;
}

export const POST = withAuth(async (request, { user }) => {
  const body = fetchModelsSchema.parse(await request.json());
  let { connectorId, apiKey, endpointUrl } = body;

  if (!apiKey && user?.orgId) {
    const org = await prisma.organization.findUnique({
      where: { id: user.orgId },
      select: { settings: true },
    });
    const saved = org?.settings?.connectors?.[connectorId];
    if (saved) {
      apiKey = saved.apiKey;
      endpointUrl = endpointUrl || saved.endpointUrl;
    }
  }

  try {
    if (connectorId === 'ollama') {
      return ok({ manualOnly: true });
    }

    if (connectorId === 'groq') {
      const validKey = assertValidAsciiKey(apiKey, 'Groq API Key');
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${validKey}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new AppError(data?.error?.message || 'Invalid Groq API key or request failed', 400);
      }
      const NON_CHAT_GROQ = /(whisper|tts|playai|orpheus|guard|safeguard|embed)/i;

      const models = (data.data || [])
        .map((m) => m.id)
        .filter((id) => Boolean(id) && !NON_CHAT_GROQ.test(id))
        .sort();
      return ok({ models });
    }

    if (connectorId === 'openai') {
      const validKey = assertValidAsciiKey(apiKey, 'OpenAI API Key');
      const res = await fetch('https://api.openai.com/v1/models', {
        headers: { Authorization: `Bearer ${validKey}` },
      });
      const data = await res.json();
      if (!res.ok) throw new AppError(data?.error?.message || 'OpenAI call failed', 400);
      const models = (data.data || [])
        .map((m) => m.id)
        .filter((id) => /^(gpt-|o1|o3|o4|chatgpt-)/.test(id))
        .sort();
      return ok({ models });
    }

    if (connectorId === 'google_ai') {
      const validKey = assertValidAsciiKey(apiKey, 'Gemini API Key');
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(validKey)}`
      );
      const data = await res.json();
      if (!res.ok) throw new AppError(data?.error?.message || 'Gemini call failed', 400);
      const models = (data.models || [])
        .filter(
          (m) =>
            Array.isArray(m.supportedGenerationMethods) &&
            m.supportedGenerationMethods.includes('generateContent')
        )
        .map((m) => m.name.replace(/^models\//, ''))
        .sort();
      return ok({ models });
    }

    if (connectorId === 'anthropic') {
      assertValidAsciiKey(apiKey, 'Anthropic API Key');
      return ok({
        models: [
          'claude-3-7-sonnet-latest',
          'claude-3-5-sonnet-latest',
          'claude-3-5-haiku-latest',
        ],
      });
    }

    if (connectorId === 'perplexity') {
      assertValidAsciiKey(apiKey, 'Perplexity API Key');
      return ok({ models: ['sonar-pro', 'sonar', 'sonar-reasoning'] });
    }

    return ok({ models: [] });
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(err?.message || 'Failed to fetch models for this key', 400);
  }
});