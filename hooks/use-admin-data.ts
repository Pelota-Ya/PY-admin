'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { ApiError } from '@/lib/api-client';
import {
  adminAuthService,
  adminBillingService,
  adminClubsService,
  adminPlayersService,
  adminStatsService,
  adminSystemService,
  type ClubListFilters,
} from '@/lib/services/admin.service';
import type { AdminClubDetail, ClubBilling, QuoteGroup } from '@/lib/types/admin';
import type { PlayerFilters } from '@/lib/types/players';
import type { Device, FunnelPeriod } from '@/lib/types/funnel';

export const useMe = () => useQuery({ queryKey: ['admin', 'me'], queryFn: adminAuthService.me, staleTime: 5 * 60_000 });

/** Guardar algo de un club: la respuesta es la ficha nueva, así la pantalla queda al día sin volver a pedirla. */
export function useSaveClub<T>(save: (input: T) => Promise<AdminClubDetail>, onSaved: (club: AdminClubDetail) => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: save,
    onSuccess: (club) => {
      qc.setQueryData(['admin', 'club', club.id], club);
      void qc.invalidateQueries({ queryKey: ['admin', 'clubs'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'overview'] });
      // Cambiar una cancha cambia la cuota.
      void qc.invalidateQueries({ queryKey: ['admin', 'billing'] });
      onSaved(club);
    },
  });
}

/** Mantiene la tabla anterior mientras llega la nueva (búsqueda, filtros, páginas). */
export const useClubs = (filters: ClubListFilters) =>
  useQuery({
    queryKey: ['admin', 'clubs', filters],
    queryFn: () => adminClubsService.list(filters),
    placeholderData: keepPreviousData,
  });

export const useClub = (id: string) =>
  useQuery({ queryKey: ['admin', 'club', id], queryFn: () => adminClubsService.get(id) });

export const usePlayers = (filters: PlayerFilters) =>
  useQuery({
    queryKey: ['admin', 'players', filters],
    queryFn: () => adminPlayersService.list(filters),
    placeholderData: keepPreviousData,
  });

export const usePlayer = (id: string) =>
  useQuery({ queryKey: ['admin', 'player', id], queryFn: () => adminPlayersService.get(id) });

export const useOverview = () =>
  useQuery({ queryKey: ['admin', 'overview'], queryFn: adminStatsService.overview, refetchInterval: 60_000 });

export const useFunnel = (period: FunnelPeriod) =>
  useQuery({
    queryKey: ['admin', 'funnel', period],
    queryFn: () => adminStatsService.funnel(period),
    placeholderData: keepPreviousData,
  });

export const useWeekly = (clubId?: string) =>
  useQuery({
    queryKey: ['admin', 'weekly', clubId ?? null],
    queryFn: () => adminStatsService.weekly(clubId),
    placeholderData: keepPreviousData,
  });

export const useApprovals = () => useQuery({ queryKey: ['admin', 'approvals'], queryFn: adminStatsService.approvals });

export const useCancellations = (period: FunnelPeriod) =>
  useQuery({
    queryKey: ['admin', 'cancellations', period],
    queryFn: () => adminStatsService.cancellations(period),
    placeholderData: keepPreviousData,
  });

export const useDemand = (period: FunnelPeriod) =>
  useQuery({
    queryKey: ['admin', 'demand', period],
    queryFn: () => adminStatsService.demand(period),
    placeholderData: keepPreviousData,
  });

export const useOccupancy = (period: FunnelPeriod) =>
  useQuery({
    queryKey: ['admin', 'occupancy', period],
    queryFn: () => adminStatsService.occupancy(period),
    placeholderData: keepPreviousData,
  });

export const useAccountOffer = () =>
  useQuery({ queryKey: ['admin', 'account-offer'], queryFn: adminStatsService.accountOffer });

export const useClubFunnel = (id: string, period: FunnelPeriod, device?: Device) =>
  useQuery({
    queryKey: ['admin', 'club-funnel', id, period, device],
    queryFn: () => adminStatsService.clubFunnel(id, period, device),
    placeholderData: keepPreviousData,
  });

/** `enabled`: soporte no ve cobros y la API le responde 403. */
export const useBillingOverview = (enabled = true) =>
  useQuery({ queryKey: ['admin', 'billing'], queryFn: adminBillingService.overview, enabled });

export const useRevenue = () =>
  useQuery({ queryKey: ['admin', 'billing', 'revenue'], queryFn: adminBillingService.revenue });

/** Mantiene la cuota anterior mientras llega la nueva (`isPlaceholderData`); por eso trae las canchas de las que salió. */
export const useQuote = (groups: QuoteGroup[]) =>
  useQuery({
    queryKey: ['admin', 'quote', groups],
    queryFn: async () => ({ groups, fee: await adminBillingService.quote(groups) }),
    enabled: groups.length > 0,
    // Las mismas canchas dan siempre la misma cuota: volver de WhatsApp sin señal no la borra.
    staleTime: Infinity,
    placeholderData: keepPreviousData,
  });

export const useClubBilling = (id: string) =>
  useQuery({ queryKey: ['admin', 'billing', id], queryFn: () => adminBillingService.get(id) });

/** Como useSaveClub: la respuesta es el plan nuevo del club; la lista de Suscripciones se vuelve a pedir. */
export function useSaveBilling<T>(id: string, save: (input: T) => Promise<ClubBilling>, onSaved: () => void) {
  const qc = useQueryClient();
  // Un doble clic llega antes de que isPending deshabilite el botón: sin este freno se cargaban dos pagos.
  const busy = useRef(false);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: (billing) => {
      void qc.invalidateQueries({ queryKey: ['admin', 'billing'], exact: true });
      qc.setQueryData(['admin', 'billing', id], billing);
      onSaved();
    },
    // Otra persona cargó un pago mientras tanto: se trae el mes que ahora toca cobrar.
    onError: (e) => {
      if (e instanceof ApiError && e.code === 'CHARGE_PERIOD_CHANGED')
        void qc.invalidateQueries({ queryKey: ['admin', 'billing', id] });
    },
    onSettled: () => {
      busy.current = false;
    },
  });
  const mutate = (input: T) => {
    if (busy.current) return;
    busy.current = true;
    mutation.mutate(input);
  };
  return { ...mutation, mutate };
}

export const useSystemChecks = () =>
  useQuery({ queryKey: ['admin', 'system'], queryFn: adminSystemService.checks, refetchInterval: 30_000 });

/** Devuelve el valor recién cuando dejó de cambiar durante `ms` (para buscadores). */
export function useDebouncedValue<T>(value: T, ms = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}
