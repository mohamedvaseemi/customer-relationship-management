'use client';

import { createContext, useContext, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import { useAuth } from '@/providers/AuthProvider';

const BusinessContext = createContext({
  businesses: [],
  activeBusiness: null,
  activeBusinessId: 'default',
  setActiveBusinessId: () => {},
  isLoading: false,
});

export function BusinessProvider({ children }) {
  const { isAuthenticated, organization } = useAuth();
  const queryClient = useQueryClient();

  const { data: appsRes, isLoading: appsLoading } = useQuery({
    queryKey: ['integrations', 'apps'],
    queryFn: () => apiClient.get('/api/v1/integrations/apps'),
    enabled: isAuthenticated,
  });

  const { data: activeRes, isLoading: activeLoading } = useQuery({
    queryKey: ['workspace', 'active-business'],
    queryFn: () => apiClient.get('/api/v1/workspace/active-business'),
    enabled: isAuthenticated,
  });

  const switchMutation = useMutation({
    mutationFn: (businessId) =>
      apiClient.post('/api/v1/workspace/active-business', { businessId }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] !== 'integrations' && query.queryKey[0] !== 'auth',
      });
    },
  });

  const businesses = useMemo(() => {
    const connected = appsRes?.data?.apps || [];
    const primary = {
      id: 'default',
      name: organization?.name ? `${organization.name} (Primary)` : 'Primary Workspace',
      platform: 'primary',
      isPrimary: true,
    };
    return [primary, ...connected];
  }, [appsRes, organization?.name]);

  const cookieId = activeRes?.data?.activeBusinessId || 'default';
  const activeBusinessId = businesses.some((b) => b.id === cookieId) ? cookieId : 'default';

  const activeBusiness =
    businesses.find((b) => b.id === activeBusinessId) || businesses[0] || null;

  function setActiveBusinessId(nextId) {
    if (nextId === activeBusinessId) return;
    switchMutation.mutate(nextId);
  }

  return (
    <BusinessContext.Provider
      value={{
        businesses,
        activeBusiness,
        activeBusinessId,
        setActiveBusinessId,
        isLoading: appsLoading || activeLoading,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusiness() {
  return useContext(BusinessContext);
}