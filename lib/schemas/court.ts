import { z } from 'zod';
import type { AdminCourt, CourtInput, Sport } from '@/lib/types/admin';

/** En el orden en que se dicen: lunes primero. El número es el de la API (0 = domingo). */
export const WEEK = [
  { day: 1, label: 'Lu' },
  { day: 2, label: 'Ma' },
  { day: 3, label: 'Mi' },
  { day: 4, label: 'Ju' },
  { day: 5, label: 'Vi' },
  { day: 6, label: 'Sá' },
  { day: 0, label: 'Do' },
];
export const SLOT_MINUTES = [60, 90, 120, 45, 30];

/** 1140 → "19:00". 1440 (cierre a medianoche) → "00:00". */
export const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/** Si el horario no entra en turnos justos, a qué hora termina el último (lo que sobra no se puede reservar). */
export function lastSlotEnd(from: string, to: string, slotMinutes: number): string | null {
  const start = toMinutes(from);
  const length = (toMinutes(to) - start + 1440) % 1440 || 1440;
  return Number.isNaN(length) || length % slotMinutes === 0 ? null : toTime(start + length - (length % slotMinutes));
}

export function describeDays(days: number[]): string {
  if (days.length === 7) return 'Todos los días';
  return WEEK.filter((d) => days.includes(d.day))
    .map((d) => d.label)
    .join(' ');
}

const time = z.string().regex(/^\d{2}:\d{2}$/, 'Elegí la hora.');

export const courtSchema = z.object({
  name: z.string().trim().min(1, 'Ingresá el nombre.'),
  description: z.string().trim(),
  sportCode: z.string(),
  slotMinutes: z.number(),
  active: z.boolean(),
  schedule: z
    .array(
      z.object({
        days: z.array(z.number()).min(1, 'Elegí al menos un día.'),
        from: time,
        to: time,
        price: z
          .string()
          .transform((v) => v.replace(/[.$\s]/g, ''))
          .pipe(z.string().regex(/^\d+$/, 'Ingresá el precio.').transform(Number)),
      }),
    )
    .min(1, 'Cargá al menos un horario.'),
});
export type CourtForm = z.input<typeof courtSchema>;
export type CourtValues = z.output<typeof courtSchema>;

export const EMPTY_BLOCK: CourtForm['schedule'][number] = {
  days: WEEK.map((d) => d.day),
  from: '09:00',
  to: '00:00',
  price: '',
};

/** Una cancha nueva copia deporte, duración, horarios y precios de la última: en un club suelen ser iguales. */
export function toCourtForm(court: AdminCourt | undefined, last: AdminCourt | undefined, count: number): CourtForm {
  const base = court ?? last;
  return {
    name: court?.name ?? `Cancha ${count + 1}`,
    description: court?.description ?? '',
    sportCode: base?.sportCode ?? 'futbol5',
    slotMinutes: base?.slotMinutes ?? 60,
    active: court?.active ?? true,
    schedule: base?.schedule.map((b) => ({
      days: b.days,
      from: toTime(b.startMinute),
      to: toTime(b.endMinute),
      price: String(b.price),
    })) ?? [EMPTY_BLOCK],
  };
}

export const toCourtInput = (v: CourtValues): CourtInput => ({
  name: v.name,
  description: v.description || undefined,
  sportCode: v.sportCode as Sport,
  slotMinutes: v.slotMinutes,
  schedule: v.schedule.map((b) => ({
    days: b.days,
    startMinute: toMinutes(b.from),
    endMinute: toMinutes(b.to) || 1440,
    price: b.price,
  })),
});
