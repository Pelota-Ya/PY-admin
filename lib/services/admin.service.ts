import { api } from '@/lib/api-client';
import type {
  AdminClubDetail,
  AdminClubSummary,
  ClubLifecycle,
  Paginated,
  PlatformStats,
  SystemCheck,
} from '@/lib/types/admin';

export interface ClubListFilters {
  q?: string;
  lifecycle?: ClubLifecycle;
  atRisk?: boolean;
  page?: number;
}

export const adminClubsService = {
  list: (filters: ClubListFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.lifecycle) params.set('lifecycle', filters.lifecycle);
    if (filters.atRisk) params.set('atRisk', 'true');
    params.set('page', String(filters.page ?? 1));
    return api<Paginated<AdminClubSummary>>(`/admin/clubs?${params}`);
  },
  get: (id: string) => api<AdminClubDetail>(`/admin/clubs/${encodeURIComponent(id)}`),
};

export const adminStatsService = {
  overview: () => api<PlatformStats>('/admin/stats/overview'),
};

export const adminSystemService = {
  checks: () => api<SystemCheck[]>('/admin/system/checks'),
};
