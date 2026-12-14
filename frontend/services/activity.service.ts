import { apiRequest } from '@/lib/api-client';
import type {
  ActivityItem,
  ActivityStatus,
  ActivityFilters,
  ActivityListResponse,
  CreateActivityPayload,
} from '@/types';

export const activityService = {
  list(filters: ActivityFilters): Promise<ActivityListResponse> {
    const query = new URLSearchParams();
    if (filters.segment) query.set('segment', filters.segment);
    if (filters.status) query.set('status', filters.status);
    if (filters.from) query.set('from', filters.from);
    if (filters.to) query.set('to', filters.to);
    if (filters.search?.trim()) query.set('search', filters.search.trim());
    query.set('page', String(filters.page ?? 1));
    query.set('limit', String(filters.limit ?? 5));

    const qs = query.toString();
    return apiRequest<ActivityListResponse>(
      `/v1/activities${qs ? `?${qs}` : ''}`,
    );
  },

  create(payload: CreateActivityPayload): Promise<ActivityItem> {
    return apiRequest<ActivityItem>('/v1/activities', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateStatus(id: string, status: ActivityStatus): Promise<ActivityItem> {
    return apiRequest<ActivityItem>(`/v1/activities/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};
