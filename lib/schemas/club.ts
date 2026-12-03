import { z } from 'zod';
import type { AdminClubDetail, ClubInput, OwnerInput } from '@/lib/types/admin';

/** "Club Ñandú 5 de Mayo" → "club-nandu-5-de-mayo" */
export const slugify = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-|-$/g, '');

const text = (min: number, message: string) => z.string().trim().min(min, message);

export const ownerSchema = z.object({
  ownerName: text(2, 'Ingresá el nombre.'),
  ownerEmail: z.email('Ingresá un email válido.'),
  ownerPhone: z.string().trim(),
  ownerPassword: z.string(),
});
export type OwnerForm = z.infer<typeof ownerSchema>;
export const EMPTY_OWNER: OwnerForm = { ownerName: '', ownerEmail: '', ownerPhone: '', ownerPassword: '' };

export const toOwnerInput = (v: OwnerForm): OwnerInput => ({
  name: v.ownerName,
  email: v.ownerEmail,
  phone: v.ownerPhone || undefined,
  password: v.ownerPassword || undefined,
});

export const clubSchema = z.object({
  name: text(2, 'Ingresá el nombre del club.'),
  slug: z
    .string()
    .trim()
    .min(3, 'Al menos 3 letras.')
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones.'),
  address: text(2, 'Ingresá la dirección.'),
  city: text(2, 'Ingresá la localidad.'),
  phone: z.string().trim(),
  // Vacío no es 0: con 0 se podría cancelar hasta el minuto en que empieza el turno.
  cancellationHours: z
    .string()
    .regex(/^\d{1,2}$/, 'Ingresá las horas, sin decimales.')
    .transform(Number)
    .refine((h) => h <= 72, 'Hasta 72 horas.'),
  notes: z.string().trim().max(2000, 'Hasta 2000 letras.'),
});
export type ClubForm = z.input<typeof clubSchema>;
export type ClubValues = z.output<typeof clubSchema>;

export const toClubForm = (c?: AdminClubDetail): ClubForm => ({
  name: c?.name ?? '',
  slug: c?.slug ?? '',
  address: c?.address ?? '',
  city: c?.city ?? '',
  phone: c?.phone ?? '',
  cancellationHours: String(c?.cancellationHours ?? 3),
  notes: c?.notes ?? '',
});

export const toClubInput = ({ phone, notes, ...v }: ClubValues): ClubInput => ({
  ...v,
  phone: phone || undefined,
  notes: notes || undefined,
});
