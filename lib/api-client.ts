import { IS_MOCK_MODE as USE_MOCKS } from '@/lib/mocks/is-mock-mode';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiInit = RequestInit & { timeoutMs?: number };

/**
 * Único punto de acceso HTTP a cancha-ya-api. Nadie hace fetch fuera de acá.
 * Con NEXT_PUBLIC_API_MOCKS=true (y fuera de producción) responde datos de ejemplo.
 */
export async function api<T>(path: string, { timeoutMs = 10_000, signal, ...init }: ApiInit = {}): Promise<T> {
  if (USE_MOCKS) {
    const { mockApi } = await import('@/lib/mocks/mock-api');
    return mockApi<T>(path);
  }
  if (!API_URL) throw new ApiError(0, 'CONFIG', 'Falta NEXT_PUBLIC_API_URL en el .env.local.');

  const timeout = AbortSignal.timeout(timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init.headers },
    });
  } catch (e) {
    if (timeout.aborted) throw new ApiError(0, 'TIMEOUT', 'La API tardó demasiado en responder. Probá de nuevo.');
    if (signal?.aborted) throw e;
    throw new ApiError(0, 'NETWORK', 'No hay conexión con la API. Revisá que esté levantada.');
  }

  if (res.status === 401 && typeof window !== 'undefined') {
    const next = window.location.pathname + window.location.search;
    window.location.assign(`/login?next=${encodeURIComponent(next)}`);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.code ?? 'UNKNOWN', body.message ?? 'Algo salió mal. Probá de nuevo.');
  }
  if (res.status === 204) return undefined as T;
  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError(res.status, 'BAD_RESPONSE', 'La API respondió algo que no esperábamos.');
  }
}
