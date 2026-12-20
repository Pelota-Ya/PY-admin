/** Contrato: pelota-ya-api/docs/contrato-api.md, sección Admin. */
export type FunnelPeriod = 'last_4_weeks' | 'this_month' | 'last_month';
export type Device = 'mobile' | 'desktop';
export type FunnelStep = 'club_view' | 'times_view' | 'slot_selected' | 'confirm_view' | 'confirm_tapped' | 'booked';
export type FunnelContact = 'call_tapped' | 'whatsapp_tapped' | 'directions_tapped';
export type ConfirmError =
  'bad_name' | 'bad_phone' | 'slot_taken' | 'court_changed' | 'too_many' | 'captcha' | 'network' | 'timeout' | 'other';
export type FunnelReason = 'no_slots' | ConfirmError;
export type VisitEventName =
  | FunnelStep
  | FunnelContact
  | 'sport_changed'
  | 'day_changed'
  | 'court_selected'
  | 'went_back'
  | 'no_slots'
  | 'confirm_error';

/** Paso en el que se quedó más gente. */
export interface BiggestLoss {
  step: FunnelStep;
  lost: number;
}

export interface FunnelClub {
  id: string;
  name: string;
  city: string;
  visits: number;
  booked: number;
  biggestLoss: BiggestLoss | null;
}

/** Todos los clubes juntos. Solo la web: lo que carga el club a mano no tiene dispositivo. */
export interface FunnelDevice {
  device: Device;
  visits: number;
  /** Visitas que reservaron. */
  booked: number;
  /** Reservas medidas: una visita puede hacer más de una. */
  bookings: number;
}

export interface FunnelList {
  period: FunnelPeriod;
  /** Siempre los dos: celular y computadora, en ese orden. */
  devices: FunnelDevice[];
  clubs: FunnelClub[];
}

/** Visitas en las que pasó algo, y cuántas de esas terminaron sin reservar. */
export interface FunnelTally<K extends string> {
  name: K;
  visits: number;
  lost: number;
}

export interface PathStep {
  name: VisitEventName;
  detail: ConfirmError | null;
  repeated: boolean;
}

export interface FunnelPath {
  steps: PathStep[];
  visits: number;
}

export interface ClubFunnel {
  club: { id: string; name: string };
  period: FunnelPeriod;
  range: { from: string; to: string };
  device: Device | null;
  visits: number;
  /** Los seis pasos, en orden. Cada uno cuenta a quienes llegaron hasta ahí o más allá. */
  steps: { step: FunnelStep; visits: number }[];
  biggestLoss: BiggestLoss | null;
  reasons: FunnelTally<FunnelReason>[];
  contacts: FunnelTally<FunnelContact>[];
  paths: { booked: FunnelPath[]; left: FunnelPath[] };
  measuredBookings: number;
  /** Reservas web reales, de todos los dispositivos. */
  webBookings: number;
}
