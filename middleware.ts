import { NextResponse, type NextRequest } from 'next/server';
import { IS_MOCK_MODE as MOCKS } from '@/lib/mocks/is-mock-mode';

/**
 * Redirige a /login si no hay cookie de sesión. Solo chequea presencia:
 * la validez (firma, expiración, rol de plataforma) la verifica la API en cada request.
 * Con datos de ejemplo en desarrollo no se exige sesión; en producción nunca se saltea.
 */
export function middleware(req: NextRequest) {
  if (MOCKS) return NextResponse.next();
  if (req.cookies.has('cy_admin_session')) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  url.searchParams.set('next', req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!login(?:/|$)|_next/static|_next/image|favicon.ico).*)'],
};
