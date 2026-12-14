export type SegmentType = 'B2G' | 'B2B';
export type ActivityStatus = 'NOT_VISITED' | 'VISITED';
export type EntitySourceType = 'MASTER' | 'HISTORY_FALLBACK';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface EntityOption {
  id: string;
  name: string;
  type: string;
  segment: SegmentType;
  region: string;
  source: EntitySourceType;
}

export interface ActivityItem {
  id: string;
  entityId: string;
  entityName: string;
  entityType: string;
  region: string;
  segment: SegmentType;
  visitDate: string;
  status: ActivityStatus;
  salesName: string;
}

export interface ActivitySummary {
  total: number;
  visited: number;
  notVisited: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ActivityListResponse {
  items: ActivityItem[];
  summary: ActivitySummary;
  pagination: PaginationMeta;
}

export interface ActivityFilters {
  segment?: SegmentType | '';
  status?: ActivityStatus | '';
  from?: string;
  to?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateActivityPayload {
  entityId: string;
  segment: SegmentType;
  visitDate: string;
  salesName: string;
  status?: ActivityStatus;
}
