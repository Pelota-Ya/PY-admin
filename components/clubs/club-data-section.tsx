'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ClubFields } from '@/components/clubs/club-fields';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveClub } from '@/hooks/use-admin-data';
import { clearDraft, editDraftKey, hasDraft, useDraft } from '@/hooks/use-draft';
import { type ClubForm, clubSchema, type ClubValues, toClubForm, toClubInput } from '@/lib/schemas/club';
import { PROVINCES } from '@/lib/provinces';
import { ApiError } from '@/lib/api-client';
import { CLUB_FIELD } from '@/lib/server-fields';
import { adminClubsService } from '@/lib/services/admin.service';
import type { AdminClubDetail } from '@/lib/types/admin';

export function ClubDataSection({ club, canEdit }: { club: AdminClubDetail; canEdit: boolean }) {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLElement>(null);
  // Si se recargó con la edición a medias, se reabre con lo escrito (sessionStorage solo existe en el navegador).
  useEffect(() => {
    if (canEdit && hasDraft(editDraftKey.club(club.id))) setEditing(true);
  }, [canEdit, club.id]);
  const rows: [string, React.ReactNode][] = [
    ['Dirección', `${club.address}, ${club.city}`],
    ['Provincia', club.province ? PROVINCES[club.province] : 'Sin cargar'],
    ['WhatsApp', club.phone ? <WhatsAppLink key="wa" phone={club.phone} /> : 'Sin cargar'],
    ['Cancelación', `Hasta ${club.cancellationHours} h antes`],
    ['Notas internas', club.notes ?? 'Sin notas'],
  ];
  return (
    <section ref={ref} className="flex flex-col scroll-mt-4 gap-3" aria-labelledby="data-title">
      <div className="flex items-center justify-between">
        <h2 id="data-title" className="text-lg font-semibold">
          Datos
        </h2>
        {canEdit && !editing && (
          <Button variant="outline" className="h-11" onClick={() => setEditing(true)}>
            Editar datos
          </Button>
        )}
      </div>
      {editing ? (
        <EditForm
          club={club}
          onDone={() => {
            setEditing(false);
            // El formulario es mucho más alto que los datos: sin esto, en el celular quedan fuera de la pantalla.
            ref.current?.scrollIntoView({ block: 'start' });
          }}
        />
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
    mode: 'onTouched',
    resolver: zodResolver(clubSchema),
    defaultValues: toClubForm(club),
  });
  const draft = editDraftKey.club(club.id);
  useDraft(draft, form);
  const close = () => {
    clearDraft(draft);
    onDone();
  };
  const save = useSaveClub(
    (v: ClubValues) => adminClubsService.update(club.id, { ...toClubInput(v), reason }),
    () => {
      toast.success('Datos guardados');
      close();
    },
  );
  return (
    <form
      onSubmit={form.handleSubmit((v) =>
        save.mutate(v, {
          onError: (err) => {
            const field = err instanceof ApiError ? CLUB_FIELD[err.code] : undefined;
            if (field) form.setError(field, { message: err.message }, { shouldFocus: true });
          },
        }),
      )}
      noValidate
      className="flex flex-col gap-4 rounded-lg border p-4"
    >
      <ClubFields
        form={form}
        slugHint="Si lo cambiás, el link anterior deja de funcionar: hay que actualizarlo en el WhatsApp del club."
      />
      <Field label="Motivo del cambio" hint="Queda en el registro del equipo.">
        <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} className={control} />
      </Field>
      <FormError error={save.error instanceof ApiError && CLUB_FIELD[save.error.code] ? null : save.error} />
      <div className="grid grid-cols-2 gap-3">
        <Button type="submit" className="h-11" disabled={save.isPending || reason.trim().length < 3}>
          {save.isPending ? 'Guardando…' : 'Guardar datos'}
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={close}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

/** "+5492926456789" → "2926456789", tocable: abre el chat. Sin agrupar: el largo del código de área varía. */
function WhatsAppLink({ phone }: { phone: string }) {
  return (
    <a
      href={`https://wa.me/${phone.replace(/\D/g, '')}`}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center underline"
    >
      {phone.replace(/^\+549?/, '')}
    </a>
  );
}
