import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sessionApi, Session, ClosingSummary } from '../api/session.api';
import toast from 'react-hot-toast';

export const useSession = () => {
  const queryClient = useQueryClient();

  const { data: currentSession, isLoading, isError, refetch } = useQuery({
    queryKey: ['session', 'current'],
    queryFn: sessionApi.getCurrentSession,
    refetchInterval: 30000, // Poll every 30s to update live revenue
    staleTime: 10000
  });

  const openSessionMutation = useMutation({
    mutationFn: sessionApi.openSession,
    onSuccess: (newSession) => {
      queryClient.setQueryData(['session', 'current'], newSession);
      toast.success('Session opened successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Failed to open session');
    }
  });

  const closeSessionMutation = useMutation({
    mutationFn: (sessionId: string) => sessionApi.closeSession(sessionId),
    onSuccess: () => {
      queryClient.setQueryData(['session', 'current'], null);
      // We don't pop a toast here because the UI will show a closing modal
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Failed to close session');
    }
  });

  return {
    currentSession,
    isLoading,
    isError,
    refetch,
    openSession: openSessionMutation.mutate,
    isOpening: openSessionMutation.isPending,
    closeSession: closeSessionMutation.mutateAsync,
    isClosing: closeSessionMutation.isPending
  };
};
