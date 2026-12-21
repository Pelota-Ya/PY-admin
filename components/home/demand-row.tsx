import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { cellLabel, fullDayLabel, leftLine, lostLine, measuredNote } from '@/lib/demand';
import type { ClubDemand } from '@/lib/types/admin';

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <h4 className="font-medium">{title}</h4>
      <ul className="flex flex-col gap-0.5 text-muted-foreground tabular-nums">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

/** Un club: lo que perdió a la vista y, al tocarlo, qué día y a qué hora lo buscaban. */
export function DemandRow({ club }: { club: ClubDemand }) {
  const left = leftLine(club);
  const note = measuredNote(club);
  const hasLists = club.fullDays.length + club.takenSlots.length + club.wantedSlots.length > 0;

  if (club.timesVisits === 0) {
    return (
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-2 py-3 text-sm">
        <span className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{club.name}</span>
          <LifecycleBadge lifecycle={club.lifecycle} />
        </span>
        <span className="text-muted-foreground">Nadie vio los horarios en este período</span>
      </div>
    );
  }

  return (
    <details className="group py-3 text-sm">
      <summary className="flex min-h-11 cursor-pointer list-none flex-col gap-1 rounded-md px-2 py-1.5 hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{club.name}</span>
            <LifecycleBadge lifecycle={club.lifecycle} />
          </span>
          <ChevronDown
            className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden
          />
        </span>
        <span className="tabular-nums">{lostLine(club)}</span>
        {left && <span className="text-muted-foreground tabular-nums">{left}</span>}
      </summary>

      <div className="flex flex-col gap-4 px-2 pt-3">
        {hasLists ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <List title="Días llenos" items={club.fullDays.map(fullDayLabel)} />
            <List title="Se ocupó al confirmar" items={club.takenSlots.map(cellLabel)} />
            <List title="Elegidos y no reservados" items={club.wantedSlots.map(cellLabel)} />
          </div>
        ) : (
          !note && <p className="text-muted-foreground">Sin días llenos ni turnos ocupados en este período.</p>
        )}
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
        <Link href={`/clubes/${club.id}`} className="flex min-h-11 items-center text-muted-foreground hover:underline">
          Ver la ficha del club
        </Link>
      </div>
    </details>
  );
}
