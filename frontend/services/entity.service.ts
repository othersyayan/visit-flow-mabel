import { apiRequest } from '@/lib/api-client';
import type { EntityOption, SegmentType } from '@/types';

export const entityService = {
  list(params: {
    segment?: SegmentType | '';
    search?: string;
  }): Promise<EntityOption[]> {
    const query = new URLSearchParams();
    if (params.segment) query.set('segment', params.segment);
    if (params.search?.trim()) query.set('search', params.search.trim());

    const qs = query.toString();
    return apiRequest<EntityOption[]>(`/v1/entities${qs ? `?${qs}` : ''}`);
  },
};
