'use client';

import Link from 'next/link';
import { use } from 'react';
import { PlanSection } from '@/components/billing/plan-section';
import { BackToList } from '@/components/common/back-to-list';
import { ClubDataSection } from '@/components/clubs/club-data-section';
import { ClubImagesSection } from '@/components/clubs/club-images-section';
import { CourtsSection } from '@/components/clubs/courts-section';
import { LifecycleSection } from '@/components/clubs/lifecycle-section';
import { OnboardingChecklist } from '@/components/clubs/onboarding-checklist';
import { OwnersSection } from '@/components/clubs/owners-section';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { PublicLink } from '@/components/clubs/public-link';
import { QueryState } from '@/components/common/query-state';
import { ClubDetailSkeleton } from '@/components/common/skeletons';
import { StatCard } from '@/components/common/stat-card';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useClub, useMe } from '@/hooks/use-admin-data';
import { formatLastActivity } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function ClubDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const club = useClub(id);
  const me = useMe();
  const c = club.data;
  const role = me.data?.platformRole;
  const canEdit = role === 'superadmin';
  const canBill = role === 'superadmin' || role === 'sales';

  return (
    <div className="flex flex-col gap-6">
      <BackToList path="/clubes" label="Clubes" />
      <QueryState
        isLoading={club.isLoading || me.isLoading}
        error={club.error ?? me.error}
        onRetry={() => {
          void club.refetch();
          void me.refetch();
        }}
        notFound="No encontramos ese club. Puede que el link esté mal o que se haya borrado."
        back={{ href: '/clubes', label: 'Ver todos los clubes' }}
        loading={<ClubDetailSkeleton />}
      />
      {c && role && (
        <>
          <header className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold">{c.name}</h1>
            <LifecycleBadge lifecycle={c.lifecycle} />
            <PublicLink slug={c.slug} />
          </header>

          <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
            <div className="flex min-w-0 flex-col gap-8">
              <CourtsSection club={c} canEdit={canEdit} />
              <OwnersSection club={c} canEdit={canEdit} />
              <ClubDataSection club={c} canEdit={canEdit} />
              <ClubImagesSection clubName={c.name} images={c.images} />
            </div>
            <aside className="flex flex-col gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Puesta en marcha</CardTitle>
                </CardHeader>
                <CardContent>
                  <OnboardingChecklist steps={c.onboarding} />
                </CardContent>
              </Card>
              <section className="grid grid-cols-2 gap-4" aria-label="Uso">
                <StatCard label="Turnos 7 días" value={String(c.bookingsLast7d)} />
                <StatCard label="Online 30 días" value={`${c.onlineShare30d}%`} />
                <StatCard
                  label="Último uso del panel"
                  value={formatLastActivity(c.lastPanelActivityAt)}
                  className="col-span-2"
                />
                <Link
                  href={`/clubes/${c.id}/embudo`}
                  className={cn(buttonVariants({ variant: 'outline' }), 'col-span-2 h-11')}
                >
                  Ver embudo de reservas
                </Link>
              </section>
              {canBill && <PlanSection clubId={c.id} />}
              {canEdit && <LifecycleSection key={c.lifecycle} club={c} />}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
