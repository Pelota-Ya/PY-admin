// Tipos del contrato con cancha-ya-api para las rutas /admin/**.
// Espejo de cancha-ya-api/docs/contrato-api.md (sección Admin). Si la API cambia, actualizar acá en el mismo PR.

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
  key: 'club_data' | 'courts' | 'price_rules' | 'owner_user' | 'whatsapp_link' | 'first_booking';
  label: string;
  done: boolean;
}

export interface AdminClubDetail extends AdminClubSummary {
  address: string;
  timezone: string;
  ownerName: string | null;
  ownerPhone: string | null;
  onboarding: OnboardingStep[];
  notes: string | null;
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
