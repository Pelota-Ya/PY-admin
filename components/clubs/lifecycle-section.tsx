'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveClub } from '@/hooks/use-admin-data';
import { LIFECYCLE_LABEL } from '@/lib/format';
import { adminClubsService } from '@/lib/services/admin.service';
import type { AdminClubDetail, ClubLifecycle } from '@/lib/types/admin';
import { inputRule } from '@/lib/input-rules';

const EFFECT: Record<ClubLifecycle, string> = {
  lead: 'El link del club no funciona.',
  onboarding: 'El link funciona. El club se está terminando de configurar.',
  pilot: 'El club usa la app gratis, a prueba.',
  active: 'El club es cliente.',
  suspended: 'El link avisa que el club no toma reservas online. El dueño no recibe un aviso: llamalo.',
  churned: 'El link deja de funcionar. Los turnos y clientes se conservan, y se puede revertir.',
};
/** Cortan las reservas del club: hay que escribir su link para confirmar. */
const HARMFUL: ClubLifecycle[] = ['lead', 'suspended', 'churned'];

/** Cambio de estado, incluida la baja. Montar con key={club.lifecycle} para que arranque en el estado actual. */
export function LifecycleSection({ club }: { club: AdminClubDetail }) {
  const [next, setNext] = useState<ClubLifecycle>(club.lifecycle);
  const [reason, setReason] = useState('');
  const [typed, setTyped] = useState('');
  const save = useSaveClub(
    () => adminClubsService.setLifecycle(club.id, next, reason),
    (c) => toast.success(`${c.name}: ${LIFECYCLE_LABEL[c.lifecycle]}`),
  );
  const harmful = HARMFUL.includes(next);
  const ready = reason.trim().length >= 3 && (!harmful || typed.trim() === club.slug);

  return (
    <section className="flex flex-col gap-3" aria-labelledby="state-title">
      <h2 id="state-title" className="text-lg font-semibold">
        Estado
      </h2>
      <form
        className="flex flex-col gap-4 rounded-lg border p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) save.mutate(undefined);
        }}
      >
        <Field label="Estado del club" hint={EFFECT[next]}>
          <select value={next} onChange={(e) => setNext(e.target.value as ClubLifecycle)} className={control}>
            {Object.entries(LIFECYCLE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        {next !== club.lifecycle && (
          <>
            <Field label="Motivo">
              <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} className={control} />
            </Field>
            {harmful && (
              <Field label={`Para confirmar, escribí ${club.slug}`}>
                <input
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  {...inputRule('slug', 60)}
                  autoCapitalize="none"
                  autoComplete="off"
                  className={control}
                />
              </Field>
            )}
            <FormError error={save.error} />
            <Button
              type="submit"
              variant={harmful ? 'destructive' : 'default'}
              className="h-auto min-h-11 py-2 whitespace-normal"
              disabled={!ready || save.isPending}
            >
              Pasar {club.name} a &ldquo;{LIFECYCLE_LABEL[next]}&rdquo;
            </Button>
          </>
        )}
      </form>
    </section>
  );
}
