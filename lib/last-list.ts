/**
 * Última vista de la lista de clubes (búsqueda, estado y página). "← Clubes" vuelve ahí en vez de a la lista
 * limpia: en la visita de venta se entra y se sale de varios clubes del mismo filtro.
 */
const KEY = 'clubes:lista';

export function rememberList(url: string) {
  try {
    sessionStorage.setItem(KEY, url);
  } catch {
    // Sin sessionStorage (modo privado estricto): vuelve a la lista limpia.
  }
}

export function lastList(): string {
  try {
    const url = sessionStorage.getItem(KEY);
    return url?.startsWith('/clubes') ? url : '/clubes';
  } catch {
    return '/clubes';
  }
}
