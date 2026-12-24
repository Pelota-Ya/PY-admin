'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { BackToList } from '@/components/common/back-to-list';
import { ClubFields } from '@/components/clubs/club-fields';
import { OwnerFields } from '@/components/clubs/owner-fields';
import { FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveClub } from '@/hooks/use-admin-data';
import { clearDraft, newId, useDraft } from '@/hooks/use-draft';
import { useHydrated } from '@/hooks/use-hydrated';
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
import { CLUB_FIELD, OWNER_FIELD } from '@/lib/server-fields';
import { adminClubsService } from '@/lib/services/admin.service';

const CLUB_DRAFT = 'club-nuevo';
const OWNER_DRAFT = 'club-nuevo:dueno';
const OWNER_LATER_DRAFT = 'club-nuevo:sin-dueno';

/** Se completa en la visita, mientras el dueño cuenta cómo es el club. Al guardar, sigue en la ficha con las canchas. */
export default function NewClubPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const [ownerLater, setOwnerLater] = useState(false);
  const errorBox = useRef<HTMLDivElement>(null);
  // "Lo cargo después" también sobrevive a una recarga o a la sesión vencida.
  useEffect(() => {
    if (sessionStorage.getItem(OWNER_LATER_DRAFT)) setOwnerLater(true);
  }, []);
  const toggleOwnerLater = (later: boolean) => {
    setOwnerLater(later);
    if (later) sessionStorage.setItem(OWNER_LATER_DRAFT, '1');
    else sessionStorage.removeItem(OWNER_LATER_DRAFT);
  };
  const club = useForm<ClubForm, unknown, ClubValues>({
    mode: 'onTouched',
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
      clearDraft(OWNER_LATER_DRAFT);
      toast.success(`${created.name} creado. Ahora cargá sus canchas.`);
      router.replace(`/clubes/${created.id}`);
    },
  );

  // Estos ya se muestran en su campo.
  const inField = save.error instanceof ApiError && (save.error.code in CLUB_FIELD || save.error.code in OWNER_FIELD);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ownerOk = ownerLater || (await owner.trigger(undefined, { shouldFocus: true }));
    await club.handleSubmit((v) => {
      if (!ownerOk) return;
      save.mutate(v, {
        onError: (err) => {
          const code = err instanceof ApiError ? err.code : '';
          if (CLUB_FIELD[code]) club.setError(CLUB_FIELD[code], { message: err.message }, { shouldFocus: true });
          else if (OWNER_FIELD[code])
            owner.setError(OWNER_FIELD[code], { message: err.message }, { shouldFocus: true });
          // Sin campo: se lleva la vista y el foco al aviso, que está al pie.
          else requestAnimationFrame(() => errorBox.current?.focus());
        },
      });
    })();
  }

  return (
    // post: si se toca antes de que cargue el JS, la contraseña del dueño no queda en la URL.
    <form method="post" onSubmit={submit} noValidate className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <BackToList path="/clubes" label="Clubes" />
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
            onChange={(e) => toggleOwnerLater(e.target.checked)}
          />
          No está ahora, lo cargo después
        </label>
        {!ownerLater && <OwnerFields form={owner} />}
      </section>

      <div ref={errorBox} tabIndex={-1} className="outline-none">
        <FormError error={inField ? null : save.error} />
      </div>
      <Button type="submit" className="h-12 text-base" disabled={save.isPending || save.isSuccess || !hydrated}>
        {save.isPending ? 'Guardando…' : 'Crear club y cargar canchas'}
      </Button>
    </form>
  );
}
