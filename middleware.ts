import { NextResponse, type NextRequest } from 'next/server';

/**
 * Redirige a /login si no hay sesión. Mira `py_admin`, un aviso sin token que la API comparte con este subdominio
 * (el token, `py_admin_session`, queda solo en el host de la API). La validez (firma, expiración, rol de plataforma)
 * la verifica la API en cada request.
 */
export function middleware(req: NextRequest) {
  if (req.cookies.has('py_admin')) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  url.searchParams.set('next', req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  // brand/ e íconos: el login los muestra antes de que haya sesión.
  matcher: ['/((?!login(?:/|$)|brand/|icon\\.svg|apple-icon\\.png|_next/static|_next/image|favicon.ico).*)'],
};
