/** Destino después del login: solo rutas de este mismo sitio (un link con otro dominio sería phishing). */
export function safeNext(next: string | null, origin: string): string {
  if (!next) return '/clubes';
  try {
    const url = new URL(next, origin);
    // "/.//otro.com" se normaliza a "//otro.com", que el navegador toma como otro sitio.
    return url.origin === origin && next.startsWith('/') && !url.pathname.startsWith('//')
      ? url.pathname + url.search
      : '/clubes';
  } catch {
    return '/clubes';
  }
}
