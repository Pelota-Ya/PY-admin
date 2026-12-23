import { formatCount, plural } from '@/lib/format';
import type {
  Device,
  FunnelContact,
  FunnelPeriod,
  FunnelReason,
  FunnelStep,
  PathStep,
  VisitEventName,
} from '@/lib/types/funnel';

/** Con menos visitas, una sola persona mueve varios puntos el porcentaje. */
export const FEW_VISITS = 30;

export const PERIOD_LABEL: Record<FunnelPeriod, string> = {
  last_4_weeks: 'Últimas 4 semanas',
  this_month: 'Este mes',
  last_month: 'Mes pasado',
};
export const PERIODS = Object.keys(PERIOD_LABEL) as FunnelPeriod[];
export const DEFAULT_PERIOD: FunnelPeriod = 'last_4_weeks';

export const DEVICE_LABEL: Record<Device, string> = { mobile: 'Celular', desktop: 'Computadora' };
export const DEVICES = Object.keys(DEVICE_LABEL) as Device[];

/** Lo que llega por la URL puede ser cualquier cosa. */
export const periodFrom = (value: string | null) => PERIODS.find((p) => p === value) ?? DEFAULT_PERIOD;
export const deviceFrom = (value: string | null) => DEVICES.find((d) => d === value);

/** "?periodo=…&dispositivo=…", sin lo que ya es el valor de siempre. */
export function funnelQuery(period: FunnelPeriod, device?: Device) {
  const p = new URLSearchParams();
  if (period !== DEFAULT_PERIOD) p.set('periodo', period);
  if (device) p.set('dispositivo', device);
  return p.size ? `?${p}` : '';
}

export const REASON_LABEL: Record<FunnelReason, string> = {
  no_slots: 'El día no tenía turnos',
  bad_name: 'Nombre mal escrito',
  bad_phone: 'Celular mal escrito',
  slot_taken: 'El horario se acababa de ocupar',
  court_changed: 'La cancha ya no estaba disponible',
  too_many: 'Llegó al tope de reservas',
  captcha: 'No pasó la verificación de seguridad',
  network: 'Sin conexión',
  timeout: 'Tardó demasiado',
  other: 'Otro error',
};

export const CONTACT_LABEL: Record<FunnelContact, string> = {
  call_tapped: 'Tocó «Llamar»',
  whatsapp_tapped: 'Tocó «WhatsApp»',
  directions_tapped: 'Tocó «Cómo llegar»',
};

const EVENT_LABEL: Record<Exclude<VisitEventName, 'confirm_error'>, string> = {
  ...CONTACT_LABEL,
  club_view: 'Abrió el link',
  times_view: 'Entró a los horarios (versión anterior)',
  slot_selected: 'Eligió horario',
  confirm_view: 'Llegó a «Confirmá tu turno»',
  confirm_tapped: 'Tocó «Confirmar turno»',
  booked: 'Reservó',
  sport_changed: 'Cambió de deporte',
  day_changed: 'Cambió de día',
  court_selected: 'Eligió cancha',
  went_back: 'Volvió atrás',
  no_slots: 'Vio un día sin turnos',
  account_offer_view: 'Vio la oferta de cuenta',
  account_offer_tapped: 'Tocó «Guardar mis datos»',
  account_ready: 'Volvió con la cuenta lista',
};
export const stepLabel = (step: FunnelStep) => EVENT_LABEL[step];

/** Dónde estaba quien se fue: el último paso al que llegó. */
export const LEFT_AT: Record<FunnelStep, string> = {
  // Neutro: en las visitas anteriores a la pantalla única, el link mostraba solo el perfil.
  club_view: 'En el link del club, sin elegir horario',
  slot_selected: 'Con el horario elegido',
  confirm_view: 'En «Confirmá tu turno»',
  confirm_tapped: 'Después de tocar «Confirmar turno»',
  booked: 'Reservó',
};

export function pathStepLabel({ name, detail, repeated }: PathStep) {
  const label =
    name === 'confirm_error' ? `No pudo: ${REASON_LABEL[detail ?? 'other'].toLowerCase()}` : EVENT_LABEL[name];
  return repeated ? `${label} (varias veces)` : label;
}

/** Nunca redondea a 0 o a 100 si no es exacto: "0%" con una reserva diría algo falso. */
export function percent(part: number, total: number) {
  if (total === 0 || part === 0) return 0;
  if (part === total) return 100;
  return Math.min(99, Math.max(1, Math.round((part / total) * 100)));
}

/** "40% (4 de 10)" */
export const share = (part: number, total: number) =>
  `${percent(part, total)}% (${formatCount(part)} de ${formatCount(total)})`;

export const visitsLabel = (n: number) => plural(n, 'visita', 'visitas');
