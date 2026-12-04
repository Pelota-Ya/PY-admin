'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ClubFields } from '@/components/clubs/club-fields';
import { OwnerFields } from '@/components/clubs/owner-fields';
import { FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveClub } from '@/hooks/use-admin-data';
import { clearDraft, newId, useDraft } from '@/hooks/use-draft';
import { ApiError } from '@/lib/api-client';
import {
  type ClubForm,
  clubSchema,
  type ClubValues,
  EMPTY_OWNER,
  type OwnerForm,
  ownerSchema,
  slugify,
  toClubForm,
  toClubInput,
  toOwnerInput,
} from '@/lib/schemas/club';
import { adminClubsService } from '@/lib/services/admin.service';

const CLUB_DRAFT = 'club-nuevo';
const OWNER_DRAFT = 'club-nuevo:dueno';

/** Se completa en la visita, mientras el dueño cuenta cómo es el club. Al guardar, sigue en la ficha con las canchas. */
export default function NewClubPage() {
  const router = useRouter();
  const [ownerLater, setOwnerLater] = useState(false);
  const club = useForm<ClubForm, unknown, ClubValues>({
    resolver: zodResolver(clubSchema),
    defaultValues: toClubForm(),
  });
  const owner = useForm<OwnerForm>({
    resolver: zodResolver(ownerSchema),
    defaultValues: EMPTY_OWNER,
    mode: 'onTouched',
  });
  const [id] = useState(newId);
  useDraft(CLUB_DRAFT, club);
  useDraft(OWNER_DRAFT, owner, ['ownerPassword']);
  // Leerlos acá suscribe el componente: react-hook-form solo calcula lo que se usa al dibujar.
  const { dirtyFields, isSubmitted } = club.formState;

  const save = useSaveClub(
    (v: ClubValues) =>
      adminClubsService.create({
        id,
        ...toClubInput(v),
        owner: ownerLater ? undefined : toOwnerInput(owner.getValues()),
      }),
    (created) => {
      clearDraft(CLUB_DRAFT);
      clearDraft(OWNER_DRAFT);
      toast.success(`${created.name} creado. Ahora cargá sus canchas.`);
      router.replace(`/clubes/${created.id}`);
    },
  );

  // Estos ya se muestran en su campo.
  const inField =
    save.error instanceof ApiError && ['SLUG_TAKEN', 'OWNER_PASSWORD', 'OWNER_EXISTS'].includes(save.error.code);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ownerOk = ownerLater || (await owner.trigger(undefined, { shouldFocus: true }));
    await club.handleSubmit((v) => {
      if (!ownerOk) return;
      save.mutate(v, {
        onError: (err) => {
          if (!(err instanceof ApiError)) return;
          if (err.code === 'SLUG_TAKEN') club.setError('slug', { message: err.message }, { shouldFocus: true });
          if (err.code === 'OWNER_PASSWORD' || err.code === 'OWNER_EXISTS')
            owner.setError('ownerPassword', { message: err.message }, { shouldFocus: true });
        },
      });
    })();
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <Link
          href="/clubes"
          className="inline-flex min-h-11 items-center self-start text-sm text-muted-foreground hover:underline"
        >
          ← Clubes
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Nuevo club</h1>
      </header>

      <ClubFields
        form={club}
        slugHint="Se arma solo con el nombre. Podés cambiarlo."
        onNameChange={(name) => {
          if (!dirtyFields.slug) club.setValue('slug', slugify(name), { shouldValidate: isSubmitted });
        }}
      />

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Dueño</h2>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="size-5"
            checked={ownerLater}
            onChange={(e) => setOwnerLater(e.target.checked)}
          />
          No está ahora, lo cargo después
        </label>
        {!ownerLater && <OwnerFields form={owner} />}
      </section>

      <FormError error={inField ? null : save.error} />
      <Button type="submit" className="h-12 text-base" disabled={save.isPending || save.isSuccess}>
        {save.isPending ? 'Guardando…' : 'Crear club y cargar canchas'}
      </Button>
    </form>
  );
}
