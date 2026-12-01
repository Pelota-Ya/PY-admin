'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { NAV } from '@/lib/navigation';

/** En el celular, los módulos van en una fila desplazable arriba (el admin se usa sobre todo en desktop). */
export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto border-b px-3 py-2 md:hidden" aria-label="Módulos">
      {NAV.map((m) => {
        const active = m.href === '/' ? pathname === '/' : pathname.startsWith(m.href);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'shrink-0 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground',
              active && 'bg-muted font-medium text-foreground',
            )}
          >
            {m.label}
          </Link>
        );
      })}
    </nav>
  );
}
