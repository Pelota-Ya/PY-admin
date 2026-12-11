'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ScheduleFields } from '@/components/clubs/schedule-fields';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveClub } from '@/hooks/use-admin-data';
import { clearDraft, editDraftKey, newId, useDraft } from '@/hooks/use-draft';
import { SPORT_LABEL } from '@/lib/format';
import {
  type CourtForm as Form,
  courtSchema,
  type CourtValues,
  SLOT_MINUTES,
  toCourtForm,
  toCourtInput,
} from '@/lib/schemas/court';
import { adminClubsService } from '@/lib/services/admin.service';
import type { AdminClubDetail, AdminCourt } from '@/lib/types/admin';

/** Alta (sin `court`) o edición de una cancha. */
export function CourtForm({ club, court, onDone }: { club: AdminClubDetail; court?: AdminCourt; onDone: () => void }) {
  const [id] = useState(newId);
  const draft = court ? editDraftKey.court(court.id) : `cancha-nueva:${club.id}`;
  // Un precio $0 se publica como gratis: se pide un segundo toque en Guardar para confirmarlo.
  const [zeroOk, setZeroOk] = useState(false);
  const [reason, setReason] = useState('Cambio de horarios o precios');
  const form = useForm<Form, unknown, CourtValues>({
    mode: 'onTouched',
    resolver: zodResolver(courtSchema),
    defaultValues: toCourtForm(court, club.courts.at(-1), club.courts.length),
  });
  useDraft(draft, form);
  // Si corrige el precio después del aviso de $0, el aviso y "Guardar igual" se van.
  useEffect(
    () => form.subscribe({ name: 'schedule', formState: { values: true }, callback: () => setZeroOk(false) }),
    [form],
  );
  const { register, handleSubmit, formState } = form;
  const save = useSaveClub(
    (v: CourtValues) =>
      court
        ? adminClubsService.updateCourt(club.id, court.id, { ...toCourtInput(v), active: v.active, reason })
        : adminClubsService.addCourt(club.id, { id, ...toCourtInput(v) }),
    () => {
      clearDraft(draft);
      toast.success(court ? 'Cancha guardada' : 'Cancha agregada');
      onDone();
    },
  );

  function cancel() {
    clearDraft(draft);
    onDone();
  }

  return (
    <form
      onSubmit={handleSubmit((v) => {
        if (!zeroOk && v.schedule.some((b) => b.price === 0)) return setZeroOk(true);
        save.mutate(v);
      })}
      noValidate
      className="flex flex-col gap-4 rounded-lg border p-4"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nombre" error={formState.errors.name?.message}>
          <input {...register('name')} maxLength={60} autoComplete="off" className={control} />
        </Field>
        <Field label="Detalle (opcional)">
          <input
            {...register('description')}
            autoComplete="off"
            maxLength={100}
            placeholder="Sintético · techada"
            className={control}
          />
        </Field>
        <Field label="Deporte">
          <select {...register('sportCode')} className={control}>
            {Object.entries(SPORT_LABEL).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Duración del turno">
          <select {...register('slotMinutes', { valueAsNumber: true })} className={control}>
            {SLOT_MINUTES.map((m) => (
              <option key={m} value={m}>
                {/* plural-ok: SLOT_MINUTES va de 30 a 120 */}
                {m} minutos
              </option>
            ))}
          </select>
        </Field>
      </div>
      <ScheduleFields form={form} />
      {court && (
        <>
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" {...register('active')} className="size-5" />
            Se puede reservar
          </label>
          <Field label="Motivo del cambio" hint="Queda en el registro del equipo.">
            <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} className={control} />
          </Field>
        </>
      )}
      {zeroOk && (
        <p role="alert" className="rounded-lg border border-amber-600/40 p-3 text-sm">
          Hay un horario con precio <b>$0</b>: en la web se va a ver gratis. Si está bien, tocá <b>Guardar igual</b>.
        </p>
      )}
      <FormError error={save.error} />
      <div className="grid grid-cols-2 gap-3">
        <Button type="submit" className="h-11" disabled={save.isPending || (!!court && reason.trim().length < 3)}>
          {save.isPending ? 'Guardando…' : zeroOk ? 'Guardar igual' : 'Guardar cancha'}
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={cancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
