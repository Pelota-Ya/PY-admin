'use client';

import { useEffect } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';

/** UUID v4. No usa crypto.randomUUID porque no existe al probar desde el celular por http en la red local. */
export function newId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

export const clearDraft = (key: string) => sessionStorage.removeItem(key);

/** Si quedó algo escrito sin guardar (para reabrir el formulario al recargar). Solo en el navegador. */
export const hasDraft = (key: string) => typeof window !== 'undefined' && sessionStorage.getItem(key) !== null;

export const editDraftKey = {
  club: (clubId: string) => `club-edit:${clubId}`,
  court: (courtId: string) => `cancha-edit:${courtId}`,
};

/**
 * Guarda lo escrito mientras la pestaña exista: si vence la sesión o el celular recarga la página en plena visita,
 * al volver está todo. Nunca guarda los campos de `secret`.
 */
export function useDraft<T extends FieldValues, V>(
  key: string | null,
  form: UseFormReturn<T, unknown, V>,
  secret: (keyof T)[] = [],
) {
  useEffect(() => {
    if (!key) return;
    const saved = sessionStorage.getItem(key);
    if (saved) form.reset({ ...form.getValues(), ...JSON.parse(saved) }, { keepDefaultValues: true });
    return form.subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        const safe = Object.fromEntries(Object.entries(values).filter(([k]) => !secret.includes(k)));
        sessionStorage.setItem(key, JSON.stringify(safe));
      },
    });
    // Se engancha una vez por formulario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
