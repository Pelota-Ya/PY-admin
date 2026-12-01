'use client';

import Link from 'next/link';
import { use } from 'react';
import { OnboardingChecklist } from '@/components/clubs/onboarding-checklist';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { QueryState } from '@/components/common/query-state';
import { StatCard } from '@/components/common/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useClub } from '@/hooks/use-admin-data';
import { formatLastActivity, SPORT_LABEL } from '@/lib/format';

export default function ClubDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const club = useClub(id);
  const c = club.data;

  return (
    <div className="flex flex-col gap-6">
      <Link href="/clubes" className="text-sm text-muted-foreground hover:underline">
        ← Clubes
      </Link>
      <QueryState isLoading={club.isLoading} error={club.error} onRetry={() => club.refetch()} />
      {c && (
        <>
          <header className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold">{c.name}</h1>
            <LifecycleBadge lifecycle={c.lifecycle} />
            <span className="text-sm text-muted-foreground">canchaya.com.ar/{c.slug}</span>
          </header>

          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Uso">
            <StatCard
              label="Canchas"
              value={String(c.courtsCount)}
              hint={c.sports.map((s) => SPORT_LABEL[s]).join(', ')}
            />
            <StatCard label="Reservas 7 días" value={String(c.bookingsLast7d)} />
            <StatCard label="Online 30 días" value={`${c.onlineShare30d}%`} />
            <StatCard label="Último uso del panel" value={formatLastActivity(c.lastPanelActivityAt)} />
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Onboarding</CardTitle>
              </CardHeader>
              <CardContent>
                <OnboardingChecklist steps={c.onboarding} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Datos</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
                  <dt className="text-muted-foreground">Dirección</dt>
                  <dd>{c.address}</dd>
                  <dt className="text-muted-foreground">Dueño</dt>
                  <dd>{c.ownerName ?? 'Sin cargar'}</dd>
                  <dt className="text-muted-foreground">Teléfono</dt>
                  <dd>{c.ownerPhone ?? 'Sin cargar'}</dd>
                  <dt className="text-muted-foreground">Plan</dt>
                  <dd>{c.plan ?? 'Sin plan'}</dd>
                  <dt className="text-muted-foreground">Zona horaria</dt>
                  <dd>{c.timezone}</dd>
                </dl>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
