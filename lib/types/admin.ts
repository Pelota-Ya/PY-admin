// Tipos del contrato con pelota-ya-api para las rutas /admin/**.
// Espejo de pelota-ya-api/docs/contrato-api.md (sección Admin). Si la API cambia, actualizar acá en el mismo PR.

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
  createdAt: string;
}

export interface OnboardingStep {
  key: string;
  label: string;
  done: boolean;
}

export interface AdminClubDetail extends AdminClubSummary {
  address: string;
  phone: string | null;
  timezone: string;
  cancellationHours: number;
  /** Internas del equipo: el club no las ve. */
  notes: string | null;
  owners: { id: string; name: string; email: string; phone: string | null }[];
  courts: AdminCourt[];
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
