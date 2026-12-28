'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { ApiError } from '@/lib/api-client';

// Reintenta solo errores de red o del servidor; un 4xx no se arregla reintentando.
const retry = (failureCount: number, error: Error) =>
  failureCount < 1 && !(error instanceof ApiError && error.status >= 400 && error.status < 500);

// 'always': sin señal el pedido falla enseguida con "No hay conexión" y Reintentar, en vez de quedar en pausa sin aviso.
export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 15_000, retry, networkMode: 'always' },
          mutations: { networkMode: 'always' },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      {children}
      {/* Arriba: en el celular, abajo tapa los botones de guardar. Sin richColors: el verde y el rojo claros no
          pasaban el contraste AA. */}
      <Toaster position="top-center" theme="system" />
    </QueryClientProvider>
  );
}
