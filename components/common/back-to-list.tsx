'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { lastList, type ListPath } from '@/lib/last-list';

/** "← Clubes" (o Jugadores) que vuelve a la lista con la búsqueda y los filtros que tenía. */
export function BackToList({ path, label }: { path: ListPath; label: string }) {
  const [href, setHref] = useState<string>(path);
  // sessionStorage solo existe en el navegador: se lee después de montar.
  useEffect(() => setHref(lastList(path)), [path]);
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center self-start text-sm text-muted-foreground hover:underline"
    >
      ← {label}
    </Link>
  );
}
