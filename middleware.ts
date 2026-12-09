import { NextResponse, type NextRequest } from 'next/server';

/**
 * Redirige a /login si no hay sesión. Mira `cy_admin`, un aviso sin token que la API comparte con este subdominio
 * (el token, `cy_admin_session`, queda solo en el host de la API). La validez (firma, expiración, rol de plataforma)
 * la verifica la API en cada request.
 */
export function middleware(req: NextRequest) {
  if (req.cookies.has('cy_admin')) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  url.searchParams.set('next', req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!login(?:/|$)|_next/static|_next/image|favicon.ico).*)'],
};
