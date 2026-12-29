import {
  Activity,
  Building2,
  Calculator,
  CreditCard,
  Filter,
  Handshake,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  ScrollText,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { PlatformRole } from '@/lib/types/admin';

export type Phase = 'MVP' | 'Fase 2' | 'Fase 3';

export interface NavModule {
  href: string;
  label: string;
  icon: LucideIcon;
  phase: Phase;
  /** Roles de plataforma que ven el módulo. La API es la que autoriza; esto solo oculta. */
  roles: PlatformRole[];
  summary: string;
  /** Funcionalidades del módulo (resumen de FUNCIONALIDADES.md). */
  features: string[];
}

const ALL: PlatformRole[] = ['superadmin', 'support', 'sales'];

export const NAV: NavModule[] = [
  {
    href: '/',
    label: 'Inicio',
    icon: LayoutDashboard,
    phase: 'MVP',
    roles: ALL,
    summary: 'Cómo viene la plataforma hoy.',
    features: [],
  },
  {
    href: '/clubes',
    label: 'Clubes',
    icon: Building2,
    phase: 'MVP',
    roles: ALL,
    summary: 'Todos los clientes y su estado.',
    features: [],
  },
  {
    href: '/embudo',
    label: 'Embudo',
    icon: Filter,
    phase: 'MVP',
    roles: ALL,
    summary: 'En qué paso se van los jugadores antes de reservar.',
    features: [],
  },
  {
    href: '/jugadores',
    label: 'Jugadores',
    icon: Users,
    phase: 'MVP',
    roles: ['superadmin', 'support'],
    summary: 'Quiénes reservan y cuántos turnos sacó cada uno.',
    features: [],
  },
  {
    href: '/soporte',
    label: 'Soporte',
    icon: LifeBuoy,
    phase: 'MVP',
    roles: ['superadmin', 'support'],
    summary: 'Resolver lo que un club o un jugador te pide por WhatsApp.',
    features: [
      'Buscar una reserva por código, teléfono o club',
      'Ver la agenda de un club en solo lectura',
      'Cancelar o mover una reserva a pedido del club (con motivo)',
      'Resetear la contraseña de un encargado',
      '"Entrar como el club" para ver lo que ve el encargado (queda auditado)',
      'Resolver conflictos de turnos fijos',
    ],
  },
  {
    href: '/ventas',
    label: 'Ventas',
    icon: Handshake,
    phase: 'Fase 2',
    roles: ['superadmin', 'sales'],
    summary: 'Seguimiento de los clubes que visitamos.',
    features: [
      'Pipeline de clubes: contacto → visita → demo → piloto → cliente',
      'Notas de cada visita y entrevista',
      'Próximo paso con fecha y responsable',
      'Convertir un contacto en club con un clic',
    ],
  },
  {
    href: '/suscripciones',
    label: 'Suscripciones',
    icon: CreditCard,
    phase: 'MVP',
    roles: ['superadmin', 'sales'],
    summary: 'Prueba gratis y pagos de cada club.',
    features: [],
  },
  {
    href: '/calculadora',
    label: 'Calculadora',
    icon: Calculator,
    phase: 'MVP',
    roles: ['superadmin', 'sales'],
    summary: 'Cuánto pagaría por mes un club que pregunta.',
    features: [],
  },
  {
    href: '/comunicaciones',
    label: 'Comunicaciones',
    icon: Megaphone,
    phase: 'Fase 2',
    roles: ['superadmin', 'support'],
    summary: 'Avisos a los clubes.',
    features: [
      'Anuncios dentro del panel de los clubes',
      'Novedades (changelog)',
      'Plantillas de mensajes de WhatsApp para onboarding y cobros',
    ],
  },
  {
    href: '/auditoria',
    label: 'Auditoría',
    icon: ScrollText,
    phase: 'MVP',
    roles: ['superadmin'],
    summary: 'Quién hizo qué y cuándo.',
    features: [
      'Registro de cada acción del admin (quién, qué, a qué club, motivo)',
      'Registro de impersonaciones',
      'Filtros por persona, club y tipo de acción',
      'Exportar a CSV',
    ],
  },
  {
    href: '/sistema',
    label: 'Sistema',
    icon: Activity,
    phase: 'MVP',
    roles: ['superadmin'],
    summary: 'Salud técnica de la plataforma.',
    features: [
      'Estado de API y base de datos',
      'Última corrida del job de turnos fijos',
      'Avisos fallidos (email / WhatsApp)',
      'Errores recientes',
      'Versión desplegada de cada repo',
    ],
  },
  {
    href: '/configuracion',
    label: 'Configuración',
    icon: Settings,
    phase: 'MVP',
    roles: ['superadmin'],
    summary: 'Ajustes globales y del equipo.',
    features: [
      'Equipo de Pelota Ya y sus roles',
      'Catálogo de deportes',
      'Valores por defecto para clubes nuevos (ventana de reserva, cancelación)',
      'Funciones activadas por club (feature flags)',
    ],
  },
];

export function findModule(href: string): NavModule {
  const m = NAV.find((n) => n.href === href);
  if (!m) throw new Error(`Módulo no registrado: ${href}`);
  return m;
}
