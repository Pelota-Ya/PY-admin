'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import {
  adminClubsService,
  adminStatsService,
  adminSystemService,
  type ClubListFilters,
} from '@/lib/services/admin.service';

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
