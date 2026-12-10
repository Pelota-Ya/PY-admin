import { useMe } from '@/hooks/use-admin-data';
import { NAV } from '@/lib/navigation';

/**
 * Módulos que ve el rol del usuario y que ya existen: uno sin funcionalidades pendientes en `navigation.ts`. Los
 * planificados no van al menú (en el celular empujaban fuera de pantalla a los que andan); su ruta sigue mostrando el
 * plan. Mientras carga el usuario, solo los que ven todos los roles. La API es la que autoriza.
 */
export function useNav() {
  const role = useMe().data?.platformRole;
  return NAV.filter(
    (m) => m.phase === 'MVP' && m.features.length === 0 && (role ? m.roles.includes(role) : m.roles.length === 3),
  );
}
