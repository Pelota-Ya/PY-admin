// Tipos del contrato con pelota-ya-api para las rutas /admin/**.
// Espejo de pelota-ya-api/docs/contrato-api.md (sección Admin). Si la API cambia, actualizar acá en el mismo PR.

import type { ProvinceCode } from '@/lib/provinces';
import type { ClubImages } from './club-images';

export type PlatformRole = 'superadmin' | 'support' | 'sales';

/** Ciclo de vida comercial de un club en la plataforma. */
export type ClubLifecycle = 'lead' | 'onboarding' | 'pilot' | 'active' | 'suspended' | 'churned';

export type Sport = 'futbol5' | 'futbol7' | 'futbol11' | 'padel' | 'tenis' | 'voley' | 'handball' | 'basquet' | 'otro';

export interface AdminClubSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
  lifecycle: ClubLifecycle;
  sports: Sport[];
  courtsCount: number;
  plan: string | null;
  /** Reservas de los últimos 7 días (web + manual + fijos). */
  bookingsLast7d: number;
  /** Porcentaje de reservas que entraron por el link público en los últimos 30 días (0–100). */
  onlineShare30d: number;
  /** ISO 8601. Última vez que alguien del club entró al panel. */
  lastPanelActivityAt: string | null;
  /**
   * Calculado por la API (única definición): club piloto o activo con 7+ días calendario
   * (hora del club) sin que nadie entre al panel. Es la señal de que volvió al WhatsApp.
   */
  atRisk: boolean;
  /** Algún dueño todavía no eligió su contraseña: el club está incompleto (no puede entrar al panel). */
  ownerWithoutPassword: boolean;
  createdAt: string;
}

export interface AdminOwner {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  /** false: se dio de alta sin contraseña y todavía no la eligió con el link. */
  hasPassword: boolean;
}

/** Link de un solo uso para que el dueño elija su contraseña. El token no se guarda en ningún lado del admin. */
export interface PasswordLink {
  token: string;
  /** ISO 8601. */
  expiresAt: string;
  owner: { name: string; phone: string | null };
}

export interface OnboardingStep {
  key: string;
  label: string;
  done: boolean;
}

export interface AdminClubDetail extends AdminClubSummary {
  address: string;
  /** Null en los clubes de antes de este dato: se carga al editar. */
  province: ProvinceCode | null;
  phone: string | null;
  timezone: string;
  cancellationHours: number;
  /** Internas del equipo: el club no las ve. */
  notes: string | null;
  owners: AdminOwner[];
  courts: AdminCourt[];
  images: ClubImages;
  onboarding: OnboardingStep[];
}

/** Un horario con su precio, para los días que lo comparten. 0 = domingo. endMinute <= startMinute cruza la medianoche. */
export interface ScheduleBlock {
  days: number[];
  startMinute: number;
  endMinute: number;
  price: number;
}

export interface CourtInput {
  name: string;
  description?: string;
  sportCode: Sport;
  slotMinutes: number;
  schedule: ScheduleBlock[];
}

export interface AdminCourt extends Omit<CourtInput, 'description'> {
  id: string;
  description: string | null;
  active: boolean;
}

export interface OwnerInput {
  name: string;
  email: string;
  phone?: string;
  password?: string;
}

export interface ClubInput {
  name: string;
  slug: string;
  address: string;
  city: string;
  province: ProvinceCode;
  phone?: string;
  cancellationHours: number;
  notes?: string;
}

export interface AdminMe {
  id: string;
  name: string;
  email: string;
  platformRole: PlatformRole;
}

/** Después de la contraseña: pedir el código de la app, o configurarla (primera vez). */
export type LoginNext = 'totp' | 'setup';

export interface TwoFactorSetup {
  /** Clave en base32, para escribirla a mano si no se puede escanear el QR. */
  secret: string;
  otpauthUrl: string;
  /** QR en SVG, generado en la API (nunca por un servicio externo: lleva el secreto). */
  qrSvg: string;
}

export interface PlatformStats {
  activeClubs: number;
  pilotClubs: number;
  bookingsLast7d: number;
  bookingsPrev7d: number;
  onlineShare30d: number;
  /** Cantidad de clubes con atRisk = true (misma regla que AdminClubSummary.atRisk). */
  atRiskClubs: number;
}

export type BookingOrigin = 'web' | 'manual' | 'recurring';

/** Turnos jugados de una semana, por cómo entraron. Contrato: GET /admin/stats/weekly. */
export interface WeeklyBookings extends Record<BookingOrigin, number> {
  /** Lunes de la semana, YYYY-MM-DD. */
  week: string;
}

export interface WeeklyTrend {
  /** `null`: todos los clubes. */
  club: { id: string; name: string } | null;
  /** 12 semanas, de la más vieja a la actual (en curso). */
  weeks: WeeklyBookings[];
}

export interface SystemCheck {
  key: string;
  label: string;
  status: 'ok' | 'warning' | 'error';
  detail: string;
  checkedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type BillingState = 'none' | 'trial' | 'active' | 'overdue';
export type PaymentMethod = 'transfer' | 'mercadopago' | 'cash';

/** Fechas YYYY-MM-DD en la zona del club. dueOn es el último día cubierto; daysLeft < 0 = vencido hace N días. */
export interface Billing {
  trialEndsOn: string | null;
  state: BillingState;
  dueOn: string | null;
  daysLeft: number | null;
}

/** La cuota del club con los precios que tiene cargados hoy. La calcula la API. */
export interface ClubFee {
  monthly: number;
  semester: number;
  annual: number;
  /** Canchas activas, tengan o no horarios. */
  activeCourts: number;
  /** Las que pagan, de la más cara a la más barata. `topPrice` = su turno más caro; paga el `percent`% de eso. */
  courts: { name: string; sportCode: Sport; topPrice: number; percent: number; amount: number }[];
}

/** Canchas de un deporte para la calculadora. `topPrice` = su turno más caro. */
export interface QuoteGroup {
  sportCode: Sport;
  count: number;
  topPrice: number;
}

export type FeeQuote = Omit<ClubFee, 'courts'>;

/** Lo que hay que cobrarle al club por su próximo mes: la cuota más alta del último mes, o el monto puesto a mano. */
export interface Charge {
  /** Primer día de ese mes (YYYY-MM-DD). null = sin prueba ni pagos cargados. */
  periodFrom: string | null;
  amount: number;
  calculated: number;
  /** La cuota anterior de la que sale `calculated` y hasta cuándo rigió. null = la de hoy. */
  peak: { fee: ClubFee; until: string } | null;
  adjustment: { amount: number; reason: string } | null;
}

export interface BillingRow extends Billing {
  id: string;
  name: string;
  slug: string;
  lifecycle: ClubLifecycle;
  fee: ClubFee;
  charge: Charge;
  /** Lo que nos pagó, por fecha de pago, sin los anulados. */
  paid: { thisMonth: number; lastMonth: number; total: number };
}

export interface ClubPayment {
  id: string;
  amount: number;
  method: PaymentMethod;
  paidOn: string;
  /** periodTo no está incluido. */
  periodFrom: string;
  periodTo: string;
  note: string | null;
  createdAt: string;
  voidedAt: string | null;
  voidReason: string | null;
}

export interface ClubBilling extends Billing {
  fee: ClubFee;
  charge: Charge;
  payments: ClubPayment[];
}

/** Turnos ofrecidos y vendidos de un período. `occupancy` va de 0 a 1. */
export interface OccupancyPeriod {
  /** Fechas locales del club, YYYY-MM-DD, las dos incluidas. */
  from: string;
  to: string;
  openSlots: number;
  bookedSlots: number;
  occupancy: number;
}

/** Una hora de la semana. `hour` 24, 25… = madrugada de una franja que abre el día anterior. */
export interface SlotOccupancy {
  dayOfWeek: number;
  hour: number;
  occupancy: number;
}

export interface ClubOccupancy {
  id: string;
  name: string;
  slug: string;
  lifecycle: ClubLifecycle;
  current: OccupancyPeriod;
  previous: OccupancyPeriod;
  courts: { id: string; name: string; sportCode: Sport; openSlots: number; bookedSlots: number; occupancy: number }[];
  busiestSlots: SlotOccupancy[];
  quietestSlots: SlotOccupancy[];
}

/** Contrato: GET /admin/stats/occupancy. Clubes en piloto o activos, del más lleno al más vacío. */
export interface OccupancyList {
  period: 'last_4_weeks' | 'this_month' | 'last_month';
  clubs: ClubOccupancy[];
}

/** Contrato: GET /admin/stats/approvals. Reservas de jugadores nuevos que el club tiene que aprobar. */
export interface ClubApprovals {
  id: string;
  name: string;
  slug: string;
  lifecycle: ClubLifecycle;
  /** Aprobadas en los últimos `days` días. */
  approved: number;
  /** Vencidas sin respuesta en los últimos `days` días. */
  expired: number;
  /** expired / (approved + expired), de 0 a 1. Las rechazadas no entran. */
  expiredShare: number;
  lostIncome: number;
  medianMinutesToApprove: number | null;
  /** Esperando ahora. */
  pending: number;
  /** Cuándo vence la pendiente más próxima, ISO. */
  nextDeadline: string | null;
  /** Deja vencer reservas seguido: hay que llamarlo. */
  needsAttention: boolean;
}

export interface ApprovalsList {
  days: number;
  clubs: ClubApprovals[];
}

/** Visitas que buscaron un turno en un día de la semana (0 = domingo) y una hora local (0–23). */
export interface DemandCell {
  dayOfWeek: number;
  hour: number;
  visits: number;
}

export interface ClubDemand {
  id: string;
  name: string;
  slug: string;
  lifecycle: ClubLifecycle;
  /** El período, en fechas locales del club (YYYY-MM-DD). */
  from: string;
  to: string;
  /** Visitas que vieron los horarios. */
  timesVisits: number;
  /** De esas, las que se fueron sin reservar. */
  leftWithoutBooking: number;
  /** Visitas que encontraron un día lleno. */
  fullDayVisits: number;
  /** Veces que el turno se ocupó mientras confirmaban. */
  slotTaken: number;
  /** Primer día del período con el día y la hora buscados medidos (YYYY-MM-DD), o null. */
  measuredSince: string | null;
  fullDays: { dayOfWeek: number; visits: number }[];
  takenSlots: DemandCell[];
  /** Horarios que eligieron en visitas que no terminaron reservando. */
  wantedSlots: DemandCell[];
}

/** Contrato: GET /admin/stats/demand. Clubes en piloto o activos, primero los que más demanda perdieron. */
export interface DemandList {
  period: 'last_4_weeks' | 'this_month' | 'last_month';
  clubs: ClubDemand[];
}

/** Plata de los turnos jugados de un club en un mes (pesos). */
export interface MonthRevenue {
  /** YYYY-MM, en la zona del club. */
  month: string;
  income: number;
  /** La parte que entró por el link (reservas web, sin turnos fijos). */
  webIncome: number;
  bookings: number;
  /** Turnos jugados sin precio cargado: no suman a `income`. */
  unpriced: number;
}

export interface ClubRevenue {
  id: string;
  name: string;
  slug: string;
  lifecycle: ClubLifecycle;
  /** 6 meses, del más viejo al actual. */
  months: MonthRevenue[];
  /** Su cuota de hoy sobre lo que cobró el último mes completo (1 = 100%). null sin cuota o sin plata ese mes. */
  planShare: number | null;
}

/** Contrato: GET /admin/billing/revenue (superadmin y sales). */
export interface RevenueList {
  months: string[];
  total: MonthRevenue[];
  clubs: ClubRevenue[];
}

/** Cancelaciones y faltazos de un club, por los turnos del período que ya empezaron. */
export interface ClubCancellations {
  id: string;
  name: string;
  slug: string;
  lifecycle: ClubLifecycle;
  /** Horas de anticipación que pide el club para cancelar. */
  cancellationHours: number;
  /** Turnos tomados: confirmados, jugados, faltazos y cancelados. */
  taken: number;
  cancelled: number;
  /** cancelled / taken, de 0 a 1. */
  cancelledShare: number;
  byCustomer: number;
  byClub: number;
  bySystem: number;
  /** Cancelados con menos anticipación que `cancellationHours`. */
  late: number;
  played: number;
  noShows: number;
  /** Faltazos / (faltazos + jugados), de 0 a 1. */
  noShowShare: number;
  lostIncome: number;
  repeatNoShowCustomers: number;
  blockedCustomers: number;
}

/** Contrato: GET /admin/stats/cancellations. Primero los que más turnos perdieron. */
export interface CancellationsList {
  period: 'last_4_weeks' | 'this_month' | 'last_month';
  /** Faltazos en 90 días que frenan a un cliente. */
  strikesToBlock: number;
  clubs: ClubCancellations[];
}
