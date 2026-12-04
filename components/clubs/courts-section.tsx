'use client';

import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CourtForm } from '@/components/clubs/court-form';
import { Button } from '@/components/ui/button';
import { editDraftKey, hasDraft } from '@/hooks/use-draft';
import { SPORT_LABEL } from '@/lib/format';
import { describeDays, toTime } from '@/lib/schemas/court';
import type { AdminClubDetail } from '@/lib/types/admin';

const pesos = new Intl.NumberFormat('es-AR');

export function CourtsSection({ club, canEdit }: { club: AdminClubDetail; canEdit: boolean }) {
  /** id de la cancha que se edita, 'new' para el alta, o null. Un club recién creado arranca en el alta. */
  const [editing, setEditing] = useState<string | null>(canEdit && club.courts.length === 0 ? 'new' : null);
  const close = () => setEditing(null);
  // Una edición a medias sobrevive a la recarga: se reabre la cancha que tenía borrador.
  useEffect(() => {
    if (!canEdit) return;
    const pending = club.courts.find((c) => hasDraft(editDraftKey.court(c.id)));
    if (pending) setEditing(pending.id);
  }, [canEdit, club.courts]);

  return (
    <section className="flex flex-col gap-3" aria-labelledby="courts-title">
      <h2 id="courts-title" className="text-lg font-semibold">
        Canchas
      </h2>
      {club.courts.map((c) =>
        editing === c.id ? (
          <CourtForm key={c.id} club={club} court={c} onDone={close} />
        ) : (
          <div key={c.id} className="flex items-start justify-between gap-3 rounded-lg border p-4">
            <div className="min-w-0 flex-1 text-sm">
              <p className="text-base font-medium">
                {c.name}
                {!c.active && <span className="font-normal text-muted-foreground"> · no se puede reservar</span>}
              </p>
              <p className="text-muted-foreground">
                {SPORT_LABEL[c.sportCode]} · {c.slotMinutes} min{c.description ? ` · ${c.description}` : ''}
              </p>
              <ul className="mt-2 flex flex-col gap-1 tabular-nums">
                {c.schedule.map((b) => (
                  <li key={`${b.days}-${b.startMinute}`} className="flex flex-wrap justify-between gap-x-3">
                    <span>
                      {describeDays(b.days)}, {toTime(b.startMinute)} a {toTime(b.endMinute)}
                    </span>
                    <span className="font-medium">${pesos.format(b.price)}</span>
                  </li>
                ))}
              </ul>
            </div>
            {canEdit && !editing && (
              <Button
                variant="outline"
                className="h-11"
                aria-label={`Editar ${c.name}`}
                onClick={() => setEditing(c.id)}
              >
                Editar
              </Button>
            )}
          </div>
        ),
      )}
      {canEdit &&
        (editing === 'new' ? (
          <CourtForm club={club} onDone={close} />
        ) : editing ? null : (
          <Button variant="outline" className="h-12 text-base" onClick={() => setEditing('new')}>
            <Plus aria-hidden /> Agregar cancha
          </Button>
        ))}
    </section>
  );
}
