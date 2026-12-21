import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { plural, SPORT_LABEL } from '@/lib/format';
import { changeLabel, formatSlot, occupancyPercent, pointsChange } from '@/lib/occupancy';
import type { ClubOccupancy, SlotOccupancy } from '@/lib/types/admin';
import { percent } from '@/lib/funnel';

/** Barra de 0 a 100%. El número va siempre al lado: la barra sola no alcanza (ni para lectores de pantalla). */
function Bar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden>
      <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
    </div>
  );
}

function Slots({ title, slots }: { title: string; slots: SlotOccupancy[] }) {
  if (slots.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <h4 className="font-medium">{title}</h4>
      <ul className="flex flex-col gap-0.5 text-muted-foreground">
        {slots.map((s) => (
          <li key={`${s.dayOfWeek}-${s.hour}`} className="tabular-nums">
            {formatSlot(s)} · {Math.round(s.occupancy * 100)}%
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Un club: el total a la vista y, al tocarlo, sus canchas y las horas más llenas y más flojas. */
export function OccupancyRow({ club }: { club: ClubOccupancy }) {
  const { current, previous } = club;
  const value = occupancyPercent(current);
  const offered = current.openSlots > 0;

  return (
    <details className="group py-3 text-sm">
      <summary className="flex min-h-11 cursor-pointer list-none flex-col gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="flex items-center gap-2">
            <span className="font-medium">{club.name}</span>
            <LifecycleBadge lifecycle={club.lifecycle} />
          </span>
          <span className="flex items-center gap-1">
            <span className="text-xl font-semibold tabular-nums">{offered ? `${value}%` : '—'}</span>
            <ChevronDown
              className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden
            />
          </span>
        </div>
        {offered ? (
          <>
            <Bar value={value} />
            <span className="text-muted-foreground tabular-nums">
              {plural(current.bookedSlots, 'turno vendido', 'turnos vendidos')} de {current.openSlots} ·{' '}
              {changeLabel(pointsChange(current, previous))}
            </span>
          </>
        ) : (
          <span className="text-muted-foreground">
            No ofreció turnos en este período: le faltan canchas activas u horarios.
          </span>
        )}
      </summary>

      <div className="flex flex-col gap-4 px-2 pt-3">
        {club.courts.length > 0 && (
          <div className="flex flex-col gap-2">
            <h4 className="font-medium">Por cancha</h4>
            <ul className="flex flex-col gap-2">
              {club.courts.map((c) => {
                const v = percent(c.bookedSlots, c.openSlots);
                return (
                  <li key={c.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
                    <span>
                      {c.name} <span className="text-muted-foreground">· {SPORT_LABEL[c.sportCode]}</span>
                    </span>
                    <span className="tabular-nums">{c.openSlots ? `${v}%` : '—'}</span>
                    <div className="col-span-2">
                      <Bar value={v} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Slots title="Horas más llenas" slots={club.busiestSlots} />
          <Slots title="Horas más flojas" slots={club.quietestSlots} />
        </div>
        <Link href={`/clubes/${club.id}`} className="flex min-h-11 items-center text-muted-foreground hover:underline">
          Ver la ficha del club
        </Link>
      </div>
    </details>
  );
}
