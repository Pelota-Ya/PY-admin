import { z } from 'zod';
import { isArPhone, PERSON_NAME, PERSON_NAME_MESSAGE, PHONE_MESSAGE } from '@/lib/input-rules';
import { PROVINCES, type ProvinceCode } from '@/lib/provinces';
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

/** Mismos topes que la API: el error sale en el campo y no como un cartel al pie después de guardar. */
const text = (min: number, max: number, message: string) =>
  // plural-ok: los topes son de varias letras
  z.string().trim().min(min, message).max(max, `Hasta ${max} letras.`);

export const MAX = { name: 80, address: 120, city: 80, owner: 80, phone: 30, email: 200 } as const;
/** Rutas propias de la web pública (las mismas que rechaza la API). */
export const RESERVED_SLUGS = [
  'admin',
  'api',
  'ayuda',
  'buscar',
  'cuenta',
  'login',
  'mis-turnos',
  'panel',
  'privacidad',
  'reserva',
  'terminos',
];

export const ownerSchema = z.object({
  ownerName: text(1, MAX.owner, 'Ingresá el nombre.')
    .min(2, 'Al menos 2 letras.')
    .regex(PERSON_NAME, PERSON_NAME_MESSAGE),
  ownerEmail: z
    .string()
    .trim()
    .pipe(z.email('Ingresá un email válido.').max(MAX.email, `Hasta ${MAX.email} letras.`)),
  ownerPhone: z
    .string()
    .trim()
    .max(MAX.phone, `Hasta ${MAX.phone} caracteres.`)
    .refine((v) => !v || isArPhone(v), PHONE_MESSAGE),
  // bcrypt usa solo los primeros 72 bytes: la API rechaza el resto.
  ownerPassword: z
    .string()
    .refine((p) => !p || p.length >= 8, 'Tiene que tener 8 caracteres o más.')
    .refine(
      (p) => new TextEncoder().encode(p).length <= 72,
      'Es demasiado larga: usá una más corta (la ñ y las letras con tilde cuentan doble).',
    ),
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
  name: text(2, MAX.name, 'Ingresá el nombre del club.'),
  slug: z
    .string()
    .trim()
    .min(3, 'Al menos 3 letras.')
    .max(60, 'Hasta 60 letras.')
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones.')
    .refine((s) => !RESERVED_SLUGS.includes(s), 'Ese link está reservado. Elegí otro.'),
  address: text(2, MAX.address, 'Ingresá la dirección.'),
  city: text(2, MAX.city, 'Ingresá la localidad.'),
  province: z
    .string()
    .refine((p) => p in PROVINCES, 'Elegí la provincia.')
    .transform((p) => p as ProvinceCode),
  phone: z
    .string()
    .trim()
    .max(MAX.phone, `Hasta ${MAX.phone} caracteres.`)
    .refine((v) => !v || isArPhone(v), PHONE_MESSAGE),
  // Vacío no es 0: con 0 se podría cancelar hasta el minuto en que empieza el turno.
  cancellationHours: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Ingresá las horas, sin decimales.')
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
  province: c?.province ?? '',
  phone: c?.phone ?? '',
  cancellationHours: String(c?.cancellationHours ?? 3),
  notes: c?.notes ?? '',
});

export const toClubInput = ({ phone, notes, ...v }: ClubValues): ClubInput => ({
  ...v,
  phone: phone || undefined,
  notes: notes || undefined,
});
