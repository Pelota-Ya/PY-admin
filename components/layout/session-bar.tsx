'use client';

import { toast } from 'sonner';
import { useMe } from '@/hooks/use-admin-data';
import { adminAuthService } from '@/lib/services/admin.service';

// Si falla, la sesión sigue abierta: ir al login haría creer que se cerró.
const leave = (close: Promise<void>) =>
  close.then(
    () => window.location.assign('/login'),
    // Abajo: arriba taparía estos mismos botones, justo cuando hay que reintentar.
    (e: Error) =>
      toast.error(`No pudimos cerrar la sesión. ${e.message}`, { id: 'logout-error', position: 'bottom-center' }),
  );

export function SessionBar() {
  const me = useMe();
  // Por si quedó abierta en otro celular o compu (por ejemplo, uno perdido): las cierra todas, incluida esta.
  const revokeAll = () => {
    if (!window.confirm('¿Cerrar tu sesión en todos los dispositivos, incluido este?')) return;
    void leave(adminAuthService.revokeAllSessions());
  };
  return (
    <div className="flex items-center justify-end gap-3 border-b px-4 text-sm text-muted-foreground">
      <span className="min-w-0 truncate">{me.data?.name}</span>
      <button type="button" className="min-h-11 shrink-0 underline" onClick={revokeAll}>
        {/* "Cerrar todas" se confundía con "Cerrar sesión": dice dónde cierra. */}
        <span className="sm:hidden">Cerrar en todos lados</span>
        <span className="max-sm:hidden">Cerrar sesión en todos lados</span>
      </button>
      <button
        type="button"
        className="min-h-11 shrink-0 underline"
        onClick={() => void leave(adminAuthService.logout())}
      >
        Cerrar sesión
      </button>
    </div>
  );
}
