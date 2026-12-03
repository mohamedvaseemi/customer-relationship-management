'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Hash, Loader2, Plus, Send } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import { cn } from '@/lib/utils';

export default function TeamChatPage() {
  const queryClient = useQueryClient();
  const [activeChannelId, setActiveChannelId] = useState(null);
  const [messageText, setMessageText] = useState('');

  const { data: channelsRes, isLoading: loadingChannels } = useQuery({
    queryKey: ['chat', 'channels'],
    queryFn: () => apiClient.get('/api/v1/chat/channels'),
  });

  const channels = channelsRes?.data || [];

  useEffect(() => {
    if (!activeChannelId && channels.length > 0) {
      setActiveChannelId(channels[0].id);
    }
  }, [channels, activeChannelId]);

  const { data: messagesRes, isLoading: loadingMessages } = useQuery({
    queryKey: ['chat', 'messages', activeChannelId],
    queryFn: () => apiClient.get(`/api/v1/chat/channels/${activeChannelId}/messages`),
    enabled: Boolean(activeChannelId),
    refetchInterval: 4000,
  });

  const createChannel = useMutation({
    mutationFn: (name) => apiClient.post('/api/v1/chat/channels', { name }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'channels'] });
      setActiveChannelId(res.data.id);
      toast.success(`#${res.data.name} created`);
    },
  });

  const sendMessage = useMutation({
    mutationFn: (content) =>
      apiClient.post(`/api/v1/chat/channels/${activeChannelId}/messages`, { content }),
    onSuccess: () => {
      setMessageText('');
      queryClient.invalidateQueries({ queryKey: ['chat', 'messages', activeChannelId] });
    },
    onError: (err) => toast.error(err.message || 'Could not send message'),
  });

  const activeChannel = channels.find((c) => c.id === activeChannelId);
  const messages = messagesRes?.data || [];

  return (
    <div className="flex h-[calc(100vh-7.5rem)] overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      {/* Channels Sidebar */}
      <aside className="w-56 shrink-0 border-r border-zinc-200 bg-zinc-50/60 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="mb-3 flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Channels
          </span>
          <button
            type="button"
            onClick={() => {
              const name = window.prompt('New channel name (e.g. sales, support):');
              if (name?.trim()) createChannel.mutate(name.trim());
            }}
            className="rounded p-1 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
            title="Create channel"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {loadingChannels ? (
          <Loader2 className="mx-auto mt-6 h-4 w-4 animate-spin text-brand" />
        ) : (
          <ul className="space-y-1">
            {channels.map((ch) => (
              <li key={ch.id}>
                <button
                  type="button"
                  onClick={() => setActiveChannelId(ch.id)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition',
                    ch.id === activeChannelId
                      ? 'bg-brand-soft text-brand-soft-fg'
                      : 'text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-zinc-800/70'
                  )}
                >
                  <Hash className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{ch.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* Message Thread */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-12 items-center gap-2 border-b border-zinc-200 px-4 dark:border-zinc-800">
          <Hash className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-semibold">{activeChannel?.name || 'general'}</h3>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {loadingMessages ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-5 w-5 animate-spin text-brand" />
            </div>
          ) : messages.length === 0 ? (
            <p className="py-12 text-center text-xs text-zinc-400">
              No messages in #{activeChannel?.name || 'general'} yet. Start the conversation below.
            </p>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="space-y-0.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {msg.sender?.fullName || 'Team Member'}
                  </span>
                  <span className="text-[10px] text-zinc-400">
                    {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {msg.content}
                </p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (messageText.trim() && activeChannelId) {
              sendMessage.mutate(messageText.trim());
            }
          }}
          className="border-t border-zinc-200 p-3 dark:border-zinc-800"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder={`Message #${activeChannel?.name || 'general'}...`}
              className="h-10 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-xs outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900"
            />
            <button
              type="submit"
              disabled={!messageText.trim() || sendMessage.isPending}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-medium text-brand-fg hover:bg-brand-hover disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}