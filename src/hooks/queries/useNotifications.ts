/**
 * useNotifications Hook
 * React Query hooks for notification queries and mutations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query';
import { getNotificationGateway } from '@/config/dependencies';
import { queryKeys } from '@/config/queryClient';
import { Notification } from '@/mappers';
import { GetNotificationsParams, NotificationsResponse } from '@/repositories/NotificationGateway';
import { showToast } from '@/utils';

/**
 * Hook to fetch user notifications
 * 
 * NOTE: This endpoint is not implemented in the real backend (NestJS).
 * It only exists in MirageJS mock. Returns empty data when using real API.
 */
export const useNotifications = (
  params?: GetNotificationsParams,
  options?: Omit<UseQueryOptions<NotificationsResponse>, 'queryKey' | 'queryFn'>
) => {
  // Check if using real API (not MirageJS)
  const isRealAPI = !__DEV__ || process.env.EXPO_PUBLIC_USE_REAL_API === 'true';
  
  return useQuery({
    queryKey: queryKeys.notifications.list(params),
    queryFn: async () => {
      if (isRealAPI) {
        console.log('[useNotifications] Endpoint not available in real API, returning empty data');
        return { notifications: [], unreadCount: 0, meta: { total: 0, page: 1, perPage: 10, totalPages: 0 } } as NotificationsResponse;
      }
      return getNotificationGateway().getNotifications(params);
    },
    ...options,
  });
};

/**
 * Hook to fetch unread notifications count
 * 
 * NOTE: This endpoint is not implemented in the real backend (NestJS).
 * It only exists in MirageJS mock. Returns 0 when using real API.
 */
export const useUnreadNotificationsCount = (
  options?: Omit<UseQueryOptions<number>, 'queryKey' | 'queryFn'>
) => {
  // Check if using real API (not MirageJS)
  const isRealAPI = !__DEV__ || process.env.EXPO_PUBLIC_USE_REAL_API === 'true';
  
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: async () => {
      if (isRealAPI) {
        console.log('[useUnreadNotificationsCount] Endpoint not available in real API, returning 0');
        return 0;
      }
      const data = await getNotificationGateway().getNotifications({ unreadOnly: true });
      return data.unreadCount;
    },
    ...options,
  });
};

/**
 * Hook to mark a notification as read
 */
export const useMarkNotificationAsRead = (
  options?: UseMutationOptions<boolean, Error, number>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: number) => getNotificationGateway().markAsRead(notificationId),
    onSuccess: () => {
      // Invalidate notifications queries to refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
    onError: () => {
      showToast.error('Erro ao marcar notificação como lida');
    },
    ...options,
  });
};

/**
 * Hook to mark all notifications as read
 */
export const useMarkAllNotificationsAsRead = (
  options?: UseMutationOptions<boolean, Error, void>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => getNotificationGateway().markAllAsRead(),
    onSuccess: () => {
      // Invalidate notifications queries to refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
      showToast.success('Todas as notificações foram marcadas como lidas');
    },
    onError: () => {
      showToast.error('Erro ao marcar notificações como lidas');
    },
    ...options,
  });
};
