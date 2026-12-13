'use client';

import { activityService } from '@/services/activity.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  ActivityStatus,
  ActivityFilters,
  CreateActivityPayload,
} from '@/types';

export function useActivities(filters: ActivityFilters, enabled = true) {
  return useQuery({
    queryKey: ['activities', filters],
    queryFn: () => activityService.list(filters),
    enabled,
  });
}

export function useCreateActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateActivityPayload) =>
      activityService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });
}

export function useUpdateActivityStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ActivityStatus }) =>
      activityService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });
}
