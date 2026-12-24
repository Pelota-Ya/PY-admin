'use client';

import { MessageCircle, Phone } from 'lucide-react';
import { use } from 'react';
import { BackToList } from '@/components/common/back-to-list';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { StatCard } from '@/components/common/stat-card';
import { PlayerBookings } from '@/components/players/player-bookings';
import { PlayerClubs } from '@/components/players/player-clubs';
import { buttonVariants } from '@/components/ui/button';
import { usePlayer } from '@/hooks/use-admin-data';
import { formatCount, formatLastActivity } from '@/lib/format';
import { cancelledHint } from '@/lib/players';
import { cn } from '@/lib/utils';

const contact = cn(buttonVariants({ variant: 'outline' }), 'h-11 px-4');

export default function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const player = usePlayer(id);
  const p = player.data;

  return (
    <div className="flex flex-col gap-6">
      <BackToList path="/jugadores" label="Jugadores" />
      <QueryState
        isLoading={player.isLoading}
        error={player.error}
        onRetry={() => player.refetch()}
        notFound="No encontramos a esa persona. Puede que el link esté mal o que ya no tenga turnos."
        back={{ href: '/jugadores', label: 'Ver todos los jugadores' }}
        loading={<RowsSkeleton count={8} tall />}
      />
      {p && (
        <>
          <header className="flex flex-col gap-3">
            <h1 className="text-2xl font-semibold [overflow-wrap:anywhere]">{p.name}</h1>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:${p.phone}`} className={contact}>
                <Phone aria-hidden /> {p.phone.replace(/^\+549?/, '')}
              </a>
              <a
                href={`https://wa.me/${p.phone.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className={contact}
              >
                <MessageCircle aria-hidden /> WhatsApp
              </a>
            </div>
            <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
              {p.accounts.length
                ? `Cuentas con turnos de este celular (sin verificar): ${p.accounts.map((a) => a.email).join(', ')}`
                : 'Sin turnos guardados en una cuenta.'}
            </p>
          </header>

          <section className="grid grid-cols-2 gap-4 lg:grid-cols-5" aria-label="Turnos en todos los clubes">
            <StatCard
              label="Turnos en total"
              value={formatCount(p.total)}
              hint={p.lastPlayedAt ? `Jugó por última vez: ${formatLastActivity(p.lastPlayedAt)}` : 'Todavía no jugó'}
              className="col-span-2 lg:col-span-1"
            />
            <StatCard label="Jugados" value={formatCount(p.played)} />
            <StatCard label="Próximos" value={formatCount(p.upcoming)} />
            <StatCard label="Faltazos" value={formatCount(p.noShows)} />
            <StatCard label="Cancelados" value={formatCount(p.cancelled)} hint={cancelledHint(p)} />
          </section>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <PlayerClubs player={p} />
            <PlayerBookings player={p} />
          </div>
        </>
      )}
    </div>
  );
}
