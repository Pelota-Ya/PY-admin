'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useNav } from '@/hooks/use-nav';

/** En el celular, los módulos van en una fila desplazable arriba. Altura cómoda para el dedo: el alta de clubes se hace desde el celular. */
export function MobileNav() {
  const pathname = usePathname();
  const nav = useNav();
  return (
    <nav className="flex gap-1 overflow-x-auto border-b px-3 py-1 md:hidden" aria-label="Módulos">
      {nav.map((m) => {
        const active = m.href === '/' ? pathname === '/' : pathname.startsWith(m.href);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex min-h-11 shrink-0 items-center rounded-md px-3 text-sm text-muted-foreground',
              active && 'bg-muted font-medium text-foreground',
            )}
          >
            {m.label}
            {m.tag && <span className="ml-1 text-xs">· {m.tag}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
