import { api } from '@/lib/api-client';
import type {
  AdminMe,
  ClubInput,
  CourtInput,
  OwnerInput,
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

const club = (id: string) => `/admin/clubs/${encodeURIComponent(id)}`;
/** Toda escritura sobre un club devuelve su ficha actualizada. */
const send = (method: string, path: string, body: object) =>
  api<AdminClubDetail>(path, { method, body: JSON.stringify(body) });

/** Las altas llevan un id propio: reintentar una que sí se guardó (se cortó la señal) no la duplica. */
export const adminClubsService = {
  list: (filters: ClubListFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.lifecycle) params.set('lifecycle', filters.lifecycle);
    if (filters.atRisk) params.set('atRisk', 'true');
    params.set('page', String(filters.page ?? 1));
    return api<Paginated<AdminClubSummary>>(`/admin/clubs?${params}`);
  },
  get: (id: string) => api<AdminClubDetail>(club(id)),
  create: (input: ClubInput & { id: string; owner?: OwnerInput }) => send('POST', '/admin/clubs', input),
  update: (id: string, input: ClubInput & { reason: string }) => send('PUT', club(id), input),
  setLifecycle: (id: string, lifecycle: ClubLifecycle, reason: string) =>
    send('PATCH', `${club(id)}/lifecycle`, { lifecycle, reason }),
  addOwner: (id: string, owner: OwnerInput) => send('POST', `${club(id)}/owners`, owner),
  addCourt: (id: string, court: CourtInput & { id: string }) => send('POST', `${club(id)}/courts`, court),
  updateCourt: (id: string, courtId: string, court: CourtInput & { active: boolean; reason: string }) =>
    send('PUT', `${club(id)}/courts/${encodeURIComponent(courtId)}`, court),
};

export const adminAuthService = {
  login: (email: string, password: string) =>
    api<AdminMe>('/admin/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => api<void>('/admin/auth/logout', { method: 'POST' }),
  me: () => api<AdminMe>('/admin/auth/me'),
};

export const adminStatsService = {
  overview: () => api<PlatformStats>('/admin/stats/overview'),
};

export const adminSystemService = {
  checks: () => api<SystemCheck[]>('/admin/system/checks'),
};
