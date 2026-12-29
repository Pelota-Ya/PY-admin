import { api } from '@/lib/api-client';
import type { PlayerDetail, PlayerFilters, PlayerList } from '@/lib/types/players';
import type { AccountOfferWeekly, ClubFunnel, Device, FunnelList, FunnelPeriod } from '@/lib/types/funnel';
import type {
  AdminMe,
  ApprovalsList,
  CancellationsList,
  DemandList,
  ClubInput,
  LoginNext,
  TwoFactorSetup,
  CourtInput,
  OwnerInput,
  AdminClubDetail,
  AdminClubSummary,
  BillingRow,
  ClubBilling,
  FeeQuote,
  QuoteGroup,
  PaymentMethod,
  ClubLifecycle,
  Paginated,
  PasswordLink,
  OccupancyList,
  PlatformStats,
  RevenueList,
  SystemCheck,
  WeeklyTrend,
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
  /** Anula el link anterior del dueño. Queda en la auditoría con el motivo. */
  passwordLink: (id: string, userId: string, reason: string) =>
    api<PasswordLink>(`${club(id)}/owners/${encodeURIComponent(userId)}/password-link`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  addCourt: (id: string, court: CourtInput & { id: string }) => send('POST', `${club(id)}/courts`, court),
  updateCourt: (id: string, courtId: string, court: CourtInput & { active: boolean; reason: string }) =>
    send('PUT', `${club(id)}/courts/${encodeURIComponent(courtId)}`, court),
};

/** Login en dos pasos: contraseña → código de la app (2FA obligatorio). */
export const adminAuthService = {
  login: (email: string, password: string) =>
    api<{ next: LoginNext }>('/admin/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  setup2fa: () => api<TwoFactorSetup>('/admin/auth/2fa/setup', { method: 'POST' }),
  confirm2fa: (code: string) =>
    api<{ user: AdminMe; backupCodes: string[] }>('/admin/auth/2fa/confirm', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  verify2fa: (code: string) =>
    api<AdminMe>('/admin/auth/2fa/verify', { method: 'POST', body: JSON.stringify({ code }) }),
  revokeAllSessions: () => api<void>('/admin/auth/sessions/revoke', { method: 'POST' }),
  logout: () => api<void>('/admin/auth/logout', { method: 'POST' }),
  me: () => api<AdminMe>('/admin/auth/me'),
};

export const adminStatsService = {
  overview: () => api<PlatformStats>('/admin/stats/overview'),
  funnel: (period: FunnelPeriod) => api<FunnelList>(`/admin/stats/funnel?period=${period}`),
  accountOffer: () => api<AccountOfferWeekly>('/admin/stats/account-offer'),
  approvals: () => api<ApprovalsList>('/admin/stats/approvals'),
  cancellations: (period: FunnelPeriod) => api<CancellationsList>(`/admin/stats/cancellations?period=${period}`),
  demand: (period: FunnelPeriod) => api<DemandList>(`/admin/stats/demand?period=${period}`),
  occupancy: (period: FunnelPeriod) => api<OccupancyList>(`/admin/stats/occupancy?period=${period}`),
  weekly: (clubId?: string) =>
    api<WeeklyTrend>(`/admin/stats/weekly${clubId ? `?clubId=${encodeURIComponent(clubId)}` : ''}`),
  clubFunnel: (id: string, period: FunnelPeriod, device?: Device) =>
    api<ClubFunnel>(`${club(id)}/funnel?${new URLSearchParams({ period, ...(device && { device }) })}`),
};

/** Cobros: solo superadmin y sales. Toda escritura devuelve el plan del club actualizado. */
export const adminBillingService = {
  overview: () => api<BillingRow[]>('/admin/billing'),
  revenue: () => api<RevenueList>('/admin/billing/revenue'),
  /** Solo calcula, no guarda nada. */
  quote: (groups: QuoteGroup[]) =>
    api<FeeQuote>('/admin/billing/quote', {
      method: 'POST',
      body: JSON.stringify({ groups: groups.map(({ count, topPrice }) => ({ count, topPrice })) }),
    }),
  get: (id: string) => api<ClubBilling>(`${club(id)}/billing`),
  setTrial: (id: string, trialEndsOn: string | null, reason: string) =>
    api<ClubBilling>(`${club(id)}/trial`, { method: 'PATCH', body: JSON.stringify({ trialEndsOn, reason }) }),
  /** `periodFrom` es el mes que se está viendo: si ya no es el que se cobra, la API responde CHARGE_PERIOD_CHANGED. */
  adjustCharge: (id: string, input: { periodFrom: string | null; amount: number; reason: string }) =>
    api<ClubBilling>(`${club(id)}/charge`, { method: 'PUT', body: JSON.stringify(input) }),
  resetCharge: (id: string, input: { periodFrom: string | null; reason: string }) =>
    api<ClubBilling>(`${club(id)}/charge/reset`, { method: 'POST', body: JSON.stringify(input) }),
  addPayment: (id: string, payment: { amount: number; method: PaymentMethod; paidOn: string; note?: string }) =>
    api<ClubBilling>(`${club(id)}/payments`, { method: 'POST', body: JSON.stringify(payment) }),
  voidPayment: (id: string, paymentId: string, reason: string) =>
    api<ClubBilling>(`${club(id)}/payments/${encodeURIComponent(paymentId)}/void`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
};

/** Personas que reservaron, de todos los clubes: solo superadmin y soporte. */
export const adminPlayersService = {
  list: ({ q, clubId, sort, page }: PlayerFilters) =>
    api<PlayerList>(
      `/admin/players?${new URLSearchParams({ ...(q && { q }), ...(clubId && { clubId }), sort, page: String(page) })}`,
    ),
  get: (id: string) => api<PlayerDetail>(`/admin/players/${encodeURIComponent(id)}`),
};

export const adminSystemService = {
  checks: () => api<SystemCheck[]>('/admin/system/checks'),
};
