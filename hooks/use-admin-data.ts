'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import {
  adminAuthService,
  adminClubsService,
  adminStatsService,
  adminSystemService,
  type ClubListFilters,
} from '@/lib/services/admin.service';
import type { AdminClubDetail } from '@/lib/types/admin';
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

export const useOverview = () =>
  useQuery({ queryKey: ['admin', 'overview'], queryFn: adminStatsService.overview, refetchInterval: 60_000 });

export const useFunnel = (period: FunnelPeriod) =>
  useQuery({
    queryKey: ['admin', 'funnel', period],
    queryFn: () => adminStatsService.funnel(period),
    placeholderData: keepPreviousData,
  });

export const useClubFunnel = (id: string, period: FunnelPeriod, device?: Device) =>
  useQuery({
    queryKey: ['admin', 'club-funnel', id, period, device],
    queryFn: () => adminStatsService.clubFunnel(id, period, device),
    placeholderData: keepPreviousData,
  });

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
