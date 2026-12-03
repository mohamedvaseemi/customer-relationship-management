'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';

export const leadsKeys = {
  all: ['leads'],
  list: (params) => ['leads', 'list', params],
  detail: (id) => ['leads', 'detail', id],
};

export function useLeads(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  return useQuery({
    queryKey: leadsKeys.list(params),
    queryFn: () => apiClient.get(`/api/v1/leads?${searchParams.toString()}`),
    placeholderData: (prev) => prev,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => apiClient.post('/api/v1/leads', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leadsKeys.all });
      toast.success('Lead created');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create lead');
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => apiClient.patch(`/api/v1/leads/${id}`, data),
    onSuccess: (_res, { id }) => {
      queryClient.invalidateQueries({ queryKey: leadsKeys.all });
      queryClient.invalidateQueries({ queryKey: leadsKeys.detail(id) });
      toast.success('Lead updated');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update lead');
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => apiClient.delete(`/api/v1/leads/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leadsKeys.all });
      toast.success('Lead moved to recycle bin');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete lead');
    },
  });
}