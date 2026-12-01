// Datos de EJEMPLO para desarrollar pantallas sin API. Solo se usan con NEXT_PUBLIC_API_MOCKS=true.
// Cuando la API tenga las rutas /admin, borrar esta carpeta y la rama USE_MOCKS de api-client.ts.
import type { AdminClubDetail, AdminClubSummary, PlatformStats, SystemCheck } from '@/lib/types/admin';
import { isAtRisk } from './risk';

type RawClub = Omit<AdminClubSummary, 'atRisk'>;

const rawClubs: RawClub[] = [
  {
    id: 'c1',
    name: 'Club Los Aromos',
    slug: 'los-aromos',
    city: 'Tu pueblo',
    lifecycle: 'pilot',
    sports: ['futbol5', 'padel', 'tenis'],
    courtsCount: 5,
    plan: 'Piloto gratis',
    bookingsLast7d: 96,
    onlineShare30d: 38,
    lastPanelActivityAt: '2026-11-30T19:42:00-03:00',
    createdAt: '2026-11-03T10:00:00-03:00',
  },
  {
    id: 'c2',
    name: 'Club Unión',
    slug: 'club-union',
    city: 'Tu pueblo',
    lifecycle: 'onboarding',
    sports: ['futbol5', 'voley'],
    courtsCount: 3,
    plan: null,
    bookingsLast7d: 0,
    onlineShare30d: 0,
    lastPanelActivityAt: '2026-11-28T11:05:00-03:00',
    createdAt: '2026-11-25T09:30:00-03:00',
  },
  {
    id: 'c3',
    name: 'Pádel Norte',
    slug: 'padel-norte',
    city: 'Pueblo vecino',
    lifecycle: 'pilot',
    sports: ['padel'],
    courtsCount: 4,
    plan: 'Piloto gratis',
    bookingsLast7d: 7,
    onlineShare30d: 12,
    lastPanelActivityAt: '2026-11-21T22:10:00-03:00',
    createdAt: '2026-11-10T16:00:00-03:00',
  },
  {
    id: 'c4',
    name: 'El Potrero',
    slug: 'el-potrero',
    city: 'Tu pueblo',
    lifecycle: 'lead',
    sports: ['futbol5', 'futbol7'],
    courtsCount: 2,
    plan: null,
    bookingsLast7d: 0,
    onlineShare30d: 0,
    lastPanelActivityAt: null,
    createdAt: '2026-11-29T18:00:00-03:00',
  },
];

const clubs: AdminClubSummary[] = rawClubs.map((c) => ({
  ...c,
  atRisk: isAtRisk(c.lifecycle, c.lastPanelActivityAt),
}));

const stats: PlatformStats = {
  activeClubs: 0,
  pilotClubs: 2,
  bookingsLast7d: 103,
  bookingsPrev7d: 81,
  onlineShare30d: 35,
  atRiskClubs: clubs.filter((c) => c.atRisk).length,
};

const checks: SystemCheck[] = [
  { key: 'api', label: 'API', status: 'ok', detail: 'Responde en 84 ms', checkedAt: '2026-11-30T19:45:00-03:00' },
  {
    key: 'db',
    label: 'Base de datos',
    status: 'ok',
    detail: 'Conexiones 6/20',
    checkedAt: '2026-11-30T19:45:00-03:00',
  },
  {
    key: 'recurring_job',
    label: 'Job de turnos fijos',
    status: 'warning',
    detail: '2 conflictos sin resolver (Los Aromos, 9/12)',
    checkedAt: '2026-11-30T08:00:00-03:00',
  },
  {
    key: 'notifications',
    label: 'Avisos a clubes',
    status: 'ok',
    detail: '0 envíos fallidos en 24 h',
    checkedAt: '2026-11-30T19:40:00-03:00',
  },
];

function detail(c: AdminClubSummary): AdminClubDetail {
  return {
    ...c,
    address: 'Av. San Martín 1450',
    timezone: 'America/Argentina/Buenos_Aires',
    ownerName: c.lifecycle === 'lead' ? null : 'Lucía (dueña)',
    ownerPhone: c.lifecycle === 'lead' ? null : '11 0000-0000',
    notes: null,
    onboarding: [
      { key: 'club_data', label: 'Datos del club y slug', done: c.lifecycle !== 'lead' },
      { key: 'courts', label: 'Canchas cargadas', done: c.courtsCount > 0 && c.lifecycle !== 'lead' },
      { key: 'price_rules', label: 'Horarios y precios', done: c.lifecycle === 'pilot' || c.lifecycle === 'active' },
      { key: 'owner_user', label: 'Usuario del dueño creado', done: c.lifecycle !== 'lead' },
      { key: 'whatsapp_link', label: 'Link puesto en WhatsApp Business', done: c.onlineShare30d > 0 },
      { key: 'first_booking', label: 'Primera reserva online', done: c.onlineShare30d > 0 },
    ],
  };
}

export async function mockApi<T>(path: string): Promise<T> {
  await new Promise((r) => setTimeout(r, 150));
  const url = new URL(path, 'http://mock');
  if (url.pathname === '/admin/stats/overview') return stats as T;
  if (url.pathname === '/admin/system/checks') return checks as T;
  if (url.pathname === '/admin/clubs') {
    const q = url.searchParams.get('q')?.toLowerCase() ?? '';
    const lifecycle = url.searchParams.get('lifecycle');
    const atRisk = url.searchParams.get('atRisk') === 'true';
    const items = clubs.filter(
      (c) =>
        (!q || c.name.toLowerCase().includes(q) || c.slug.includes(q)) &&
        (!lifecycle || c.lifecycle === lifecycle) &&
        (!atRisk || c.atRisk),
    );
    return { items, total: items.length, page: 1, pageSize: 50 } as T;
  }
  const m = url.pathname.match(/^\/admin\/clubs\/([^/]+)$/);
  if (m) {
    const c = clubs.find((x) => x.id === m[1]);
    if (c) return detail(c) as T;
  }
  const { ApiError } = await import('@/lib/api-client');
  throw new ApiError(404, 'NOT_FOUND', 'No encontramos lo que buscabas.');
}
