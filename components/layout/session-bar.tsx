'use client';

import { useMe } from '@/hooks/use-admin-data';
import { adminAuthService } from '@/lib/services/admin.service';

export function SessionBar() {
  const me = useMe();
  return (
    <div className="flex items-center justify-end gap-3 border-b px-4 text-sm text-muted-foreground">
      <span className="truncate">{me.data?.name}</span>
      <button
        type="button"
        className="min-h-11 underline"
        onClick={() => void adminAuthService.logout().finally(() => window.location.assign('/login'))}
      >
        Cerrar sesión
      </button>
    </div>
  );
}
