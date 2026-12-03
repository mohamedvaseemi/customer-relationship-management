import crypto from 'node:crypto';
import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { AppError } from '@/server/http/errors';
import { prisma } from '@/db/prisma';
import { AI_CONNECTOR_IDS, runAiCompletion } from '@/server/ai/provider';
import { getDashboardSummary } from '@/modules/dashboard/dashboard.service';

const sendMessageSchema = z.object({
  chatId: z.string().optional().nullable(),
  connectorId: z.string().min(2),
  message: z.string().trim().min(1, 'Message cannot be empty').max(4000),
  includeCrmContext: z.boolean().optional().default(true),
});

export const GET = withAuth(async (_request, ctx) => {
  const org = await prisma.organization.findUnique({
    where: { id: ctx.orgId },
    select: { settings: true },
  });

  const settings = org?.settings && typeof org.settings === 'object' ? org.settings : {};
  const connectors = settings.connectors || {};

  const availableModels = AI_CONNECTOR_IDS.filter((id) => Boolean(connectors[id])).map((id) => ({
    id,
    model: connectors[id].modelOrTarget || 'default',
  }));

  const allChats = Array.isArray(settings.aiChats) ? settings.aiChats : [];
  const userChats = allChats.filter((c) => c.userId === ctx.userId);

  return ok({
    availableModels,
    chats: userChats,
  });
});

export const POST = withAuth(async (request, ctx) => {
  const input = sendMessageSchema.parse(await request.json());

  const org = await prisma.organization.findUnique({
    where: { id: ctx.orgId },
    select: { name: true, settings: true },
  });

  const settings = org?.settings && typeof org.settings === 'object' ? org.settings : {};
  const connectorConfig = settings.connectors?.[input.connectorId];

  if (!connectorConfig) {
    throw new AppError('Selected AI model is not configured. Connect it in Integrations first.', 400);
  }

  let systemPrompt = `You are Nexa AI, an expert B2B CRM assistant inside Nexa CRM for organization "${org?.name || 'Workspace'}". Be concise, actionable, and professional.`;

  if (input.includeCrmContext) {
    const summary = await getDashboardSummary(ctx.orgId, ctx.businessId);
    const crmSnapshot = {
      kpis: summary.kpis,
      pipelineStages: summary.stageBreakdown,
      recentLeads: summary.recentLeads.map((l) => ({
        name: `${l.firstName} ${l.lastName || ''}`.trim(),
        email: l.email,
        stage: l.lifecycleStage,
        source: l.leadSource,
      })),
    };
    systemPrompt += `\n\nLive CRM snapshot for the currently selected business:\n${JSON.stringify(crmSnapshot)}`;
  }

  const allChats = Array.isArray(settings.aiChats) ? [...settings.aiChats] : [];
  let chat = input.chatId
    ? allChats.find((c) => c.id === input.chatId && c.userId === ctx.userId)
    : null;

  const userMsg = {
    id: crypto.randomUUID(),
    role: 'user',
    content: input.message,
    createdAt: new Date().toISOString(),
  };

  const historyMessages = chat ? [...chat.messages.slice(-16), userMsg] : [userMsg];

  const replyText = await runAiCompletion({
    connectorId: input.connectorId,
    config: connectorConfig,
    systemPrompt,
    messages: historyMessages,
  });

  const assistantMsg = {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: replyText || 'No response generated.',
    model: connectorConfig.modelOrTarget || input.connectorId,
    createdAt: new Date().toISOString(),
  };

  if (chat) {
    chat = {
      ...chat,
      connectorId: input.connectorId,
      updatedAt: new Date().toISOString(),
      messages: [...chat.messages, userMsg, assistantMsg],
    };
    const idx = allChats.findIndex((c) => c.id === chat.id);
    allChats[idx] = chat;
  } else {
    chat = {
      id: crypto.randomUUID(),
      userId: ctx.userId,
      businessId: ctx.businessId,
      connectorId: input.connectorId,
      title: input.message.slice(0, 48) + (input.message.length > 48 ? '...' : ''),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [userMsg, assistantMsg],
    };
    allChats.unshift(chat);
  }

  // Keep the 30 most recent chats to keep settings JSONB lean
  const trimmedChats = allChats
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 30);

  await prisma.organization.update({
    where: { id: ctx.orgId },
    data: {
      settings: {
        ...settings,
        aiChats: trimmedChats,
      },
    },
  });

  return ok({ chat });
});