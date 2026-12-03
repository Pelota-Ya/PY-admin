'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ClubFields } from '@/components/clubs/club-fields';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveClub } from '@/hooks/use-admin-data';
import { type ClubForm, clubSchema, type ClubValues, toClubForm, toClubInput } from '@/lib/schemas/club';
import { adminClubsService } from '@/lib/services/admin.service';
import type { AdminClubDetail } from '@/lib/types/admin';

export function ClubDataSection({ club, canEdit }: { club: AdminClubDetail; canEdit: boolean }) {
  const [editing, setEditing] = useState(false);
  const rows = [
    ['Dirección', `${club.address}, ${club.city}`],
    ['WhatsApp', club.phone ?? 'Sin cargar'],
    ['Cancelación', `Hasta ${club.cancellationHours} h antes`],
    ['Notas internas', club.notes ?? 'Sin notas'],
  ];
  return (
    <section className="flex flex-col gap-3" aria-labelledby="data-title">
      <div className="flex items-center justify-between">
        <h2 id="data-title" className="text-lg font-semibold">
          Datos
        </h2>
        {canEdit && !editing && (
          <Button variant="outline" className="h-10" onClick={() => setEditing(true)}>
            Editar datos
          </Button>
        )}
      </div>
      {editing ? (
        <EditForm club={club} onDone={() => setEditing(false)} />
      ) : (
        <dl className="grid grid-cols-[8rem_1fr] gap-y-2 rounded-lg border p-4 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words whitespace-pre-line">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function EditForm({ club, onDone }: { club: AdminClubDetail; onDone: () => void }) {
  const [reason, setReason] = useState('Corrección de datos');
  const form = useForm<ClubForm, unknown, ClubValues>({
    resolver: zodResolver(clubSchema),
    defaultValues: toClubForm(club),
  });
  const save = useSaveClub(
    (v: ClubValues) => adminClubsService.update(club.id, { ...toClubInput(v), reason }),
    () => {
      toast.success('Datos guardados');
      onDone();
    },
  );
  return (
    <form
      onSubmit={form.handleSubmit((v) => save.mutate(v))}
      noValidate
      className="flex flex-col gap-4 rounded-lg border p-4"
    >
      <ClubFields
        form={form}
        slugHint="Si lo cambiás, el link anterior deja de funcionar: hay que actualizarlo en el WhatsApp del club."
      />
      <Field label="Motivo del cambio" hint="Queda en el registro del equipo.">
        <input value={reason} onChange={(e) => setReason(e.target.value)} className={control} />
      </Field>
      <FormError error={save.error} />
      <div className="grid grid-cols-2 gap-3">
        <Button type="submit" className="h-11" disabled={save.isPending || reason.trim().length < 3}>
          {save.isPending ? 'Guardando…' : 'Guardar datos'}
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
