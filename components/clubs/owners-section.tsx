'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { OwnerFields } from '@/components/clubs/owner-fields';
import { PasswordLinkAction } from '@/components/clubs/password-link-action';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveClub } from '@/hooks/use-admin-data';
import { EMPTY_OWNER, type OwnerForm, ownerSchema, toOwnerInput } from '@/lib/schemas/club';
import { ApiError } from '@/lib/api-client';
import { OWNER_FIELD } from '@/lib/server-fields';
import { adminClubsService } from '@/lib/services/admin.service';
import type { AdminClubDetail } from '@/lib/types/admin';

export function OwnersSection({ club, canEdit }: { club: AdminClubDetail; canEdit: boolean }) {
  const [adding, setAdding] = useState(false);
  return (
    <section className="flex flex-col gap-3" aria-labelledby="owners-title">
      <h2 id="owners-title" className="text-lg font-semibold">
        Dueños
      </h2>
      {club.owners.length === 0 && !adding && (
        <p className="text-sm text-muted-foreground">Todavía nadie puede entrar al panel de este club.</p>
      )}
      {club.owners.map((o) => (
        <div key={o.id} className="flex flex-col gap-2 rounded-lg border p-4 text-sm">
          <div>
            <p className="flex flex-wrap items-center gap-2 text-base font-medium">
              {o.name}
              {!o.hasPassword && <Badge variant="outline">Sin contraseña</Badge>}
            </p>
            <p className="break-all text-muted-foreground">{o.email}</p>
            {o.phone && (
              <a href={`tel:${o.phone}`} className="inline-flex min-h-11 items-center underline">
                {o.phone}
              </a>
            )}
            {!o.hasPassword && (
              <p className="text-muted-foreground">
                Todavía no puede entrar: mandale el link para que elija su contraseña.
              </p>
            )}
          </div>
          <PasswordLinkAction club={club} owner={o} />
        </div>
      ))}
      {adding && <AddOwner clubId={club.id} onDone={() => setAdding(false)} />}
      {canEdit && !adding && (
        <Button variant="outline" className="h-11" onClick={() => setAdding(true)}>
          Agregar dueño
        </Button>
      )}
    </section>
  );
}

function AddOwner({ clubId, onDone }: { clubId: string; onDone: () => void }) {
  const form = useForm<OwnerForm>({
    mode: 'onTouched',
    resolver: zodResolver(ownerSchema),
    defaultValues: EMPTY_OWNER,
  });
  const save = useSaveClub(
    (v: OwnerForm) => adminClubsService.addOwner(clubId, toOwnerInput(v)),
    (club) => {
      // Si el email ya tenía usuario, la API lo suma con SU nombre: se avisa si no es el que se escribió.
      const typed = form.getValues();
      const added = club.owners.find((o) => o.email.toLowerCase() === typed.ownerEmail.trim().toLowerCase());
      if (added && added.name.trim() !== typed.ownerName.trim())
        toast.success(`Dueño agregado. Ya tenía usuario: figura como «${added.name}».`);
      else toast.success('Dueño agregado');
      onDone();
    },
  );
  return (
    <form
      onSubmit={form.handleSubmit((v) =>
        save.mutate(v, {
          onError: (err) => {
            const field = err instanceof ApiError ? OWNER_FIELD[err.code] : undefined;
            if (field) form.setError(field, { message: err.message }, { shouldFocus: true });
          },
        }),
      )}
      noValidate
      className="flex flex-col gap-4 rounded-lg border p-4"
    >
      <OwnerFields form={form} />
      <FormError error={save.error instanceof ApiError && OWNER_FIELD[save.error.code] ? null : save.error} />
      <div className="grid grid-cols-2 gap-3">
        <Button type="submit" className="h-11" disabled={save.isPending}>
          {save.isPending ? 'Guardando…' : 'Guardar dueño'}
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
