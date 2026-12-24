/**
 * Última vista de cada lista (búsqueda, filtros y página). "← Clubes" vuelve ahí en vez de a la lista limpia: en la
 * visita de venta se entra y se sale de varios clubes del mismo filtro.
 */
export type ListPath = '/clubes' | '/jugadores';

const key = (path: ListPath) => `${path.slice(1)}:lista`;

export function rememberList(path: ListPath, url: string) {
  try {
    sessionStorage.setItem(key(path), url);
  } catch {
    // Sin sessionStorage (modo privado estricto): vuelve a la lista limpia.
  }
}

export function lastList(path: ListPath): string {
  try {
    const url = sessionStorage.getItem(key(path));
    return url?.startsWith(path) ? url : path;
  } catch {
    return path;
  }
}
