import { useMe } from '@/hooks/use-admin-data';
import { NAV } from '@/lib/navigation';

const ORDER = { MVP: 0, 'Fase 2': 1, 'Fase 3': 2 } as const;

/**
 * Módulos que ve el rol del usuario, con los que ya existen primero (en el celular la fila es larga y se recorre de
 * izquierda a derecha). Mientras carga el usuario, solo los que ven todos los roles. La API es la que autoriza.
 * `tag`: la fase, o "Pronto" si es del MVP pero todavía no está hecho (tiene funcionalidades pendientes).
 */
export function useNav() {
  const role = useMe().data?.platformRole;
  return NAV.filter((m) => (role ? m.roles.includes(role) : m.roles.length === 3))
    .sort((a, b) => ORDER[a.phase] - ORDER[b.phase])
    .map((m) => ({ ...m, tag: m.phase !== 'MVP' ? m.phase : m.features.length > 0 ? 'Pronto' : null }));
}
