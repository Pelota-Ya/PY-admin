import type { ClubForm, OwnerForm } from '@/lib/schemas/club';

/**
 * Errores de la API que tienen un campo en los formularios del admin: el mensaje va en ese campo, con el foco ahí
 * (en el celular el aviso del pie queda pantallas más abajo). Cada campo de estos tiene que mostrar su `error`.
 */
export const CLUB_FIELD: Record<string, keyof ClubForm> = { SLUG_TAKEN: 'slug', CLUB_PHONE: 'phone' };

export const OWNER_FIELD: Record<string, keyof OwnerForm> = {
  OWNER_PASSWORD: 'ownerPassword',
  OWNER_EXISTS: 'ownerPassword',
  OWNER_PHONE: 'ownerPhone',
  OWNER_ALREADY_IN_CLUB: 'ownerEmail',
};
