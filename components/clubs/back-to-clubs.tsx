'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { lastList } from '@/lib/last-list';

/** "← Clubes" que vuelve a la lista con la búsqueda y el filtro que tenía. */
export function BackToClubs() {
  const [href, setHref] = useState('/clubes');
  // sessionStorage solo existe en el navegador: se lee después de montar.
  useEffect(() => setHref(lastList()), []);
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center self-start text-sm text-muted-foreground hover:underline"
    >
      ← Clubes
    </Link>
  );
}
