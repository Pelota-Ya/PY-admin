'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useNav } from '@/hooks/use-nav';

export function Sidebar() {
  const pathname = usePathname();
  const nav = useNav();
  return (
    <aside className="hidden w-60 shrink-0 flex-col gap-1 border-r bg-sidebar p-3 md:flex">
      <div className="px-2 pb-4 pt-1">
        <p className="text-sm font-semibold">Pelota Ya</p>
        <p className="text-xs text-muted-foreground">Admin interno</p>
      </div>
      <nav className="flex flex-col gap-0.5" aria-label="Módulos">
        {nav.map((m) => {
          const active = m.href === '/' ? pathname === '/' : pathname.startsWith(m.href);
          return (
            <Link
              key={m.href}
              href={m.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent',
                active && 'bg-sidebar-accent font-medium text-sidebar-foreground',
              )}
            >
              <m.icon className="size-4" aria-hidden />
              <span className="flex-1">{m.label}</span>
              {m.tag && (
                <span className="rounded border border-sidebar-foreground/30 px-1 text-xs text-sidebar-foreground">
                  {m.tag}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
