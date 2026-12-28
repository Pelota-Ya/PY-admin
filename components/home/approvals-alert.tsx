'use client';

import Link from 'next/link';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useApprovals } from '@/hooks/use-admin-data';
import { expiredLine, pendingLine, responseLine } from '@/lib/approvals';

/**
 * Reservas de jugadores nuevos que el club tiene que aprobar. Un club que las deja vencer pierde jugadores: es una
 * alerta de soporte, como "Clubes en riesgo".
 */
export function ApprovalsAlert() {
  const approvals = useApprovals();
  const data = approvals.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reservas para aprobar</CardTitle>
        <CardDescription>
          Las de jugadores nuevos que el club tiene que aceptar. Si no responde, vencen 2 h antes del turno.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-sm">
        <QueryState
          isLoading={approvals.isLoading}
          error={approvals.error}
          onRetry={() => approvals.refetch()}
          loading={<RowsSkeleton count={3} tall />}
        />
        {data?.clubs.length === 0 && (
          <p className="text-muted-foreground">
            {/* plural-ok: la API siempre mira 30 días */}
            Ningún club tuvo reservas para aprobar en los últimos {data.days} días.
          </p>
        )}
        {data?.clubs.map((c) => {
          const lines = [expiredLine(c), responseLine(c), pendingLine(c)].filter(Boolean);
          return (
            <Link
              key={c.id}
              href={`/clubes/${c.id}`}
              className="flex min-h-11 min-w-0 flex-col gap-1 rounded-md px-2 py-1.5 hover:bg-muted/50"
            >
              <span className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{c.name}</span>
                <LifecycleBadge lifecycle={c.lifecycle} />
                {c.needsAttention && (
                  <Badge className="border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                    Deja vencer reservas
                  </Badge>
                )}
              </span>
              {lines.map((l) => (
                <span key={l} className="text-muted-foreground tabular-nums">
                  {l}
                </span>
              ))}
            </Link>
          );
        })}
        {data && data.clubs.length > 0 && (
          <p className="px-2 pt-1 text-xs text-muted-foreground">
            {/* plural-ok: la API siempre mira 30 días */}
            Últimos {data.days} días. Las que el club rechazó no se cuentan.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
