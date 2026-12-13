'use client';

import { useQuery } from '@tanstack/react-query';
import { entityService } from '@/services/entity.service';

import type { SegmentType } from '@/types';

export function useEntities(
  params: { segment?: SegmentType | ''; search?: string },
  enabled = true,
) {
  return useQuery({
    queryKey: ['entities', params.segment ?? '', params.search ?? ''],
    queryFn: () => entityService.list(params),
    enabled,
    staleTime: 30_000,
  });
}
