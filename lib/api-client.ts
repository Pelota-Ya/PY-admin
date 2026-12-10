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

/** Único punto de acceso HTTP a pelota-ya-api. Nadie hace fetch fuera de acá. */
export async function api<T>(path: string, { timeoutMs = 10_000, signal, ...init }: ApiInit = {}): Promise<T> {
  if (!API_URL) throw new ApiError(0, 'CONFIG', 'Falta NEXT_PUBLIC_API_URL en el .env.local.');

  const timeout = AbortSignal.timeout(timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      credentials: 'include',
      // Solo con cuerpo: en un GET ese header obliga al navegador a un preflight CORS (un viaje más con señal mala).
      headers: { ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
    });
  } catch (e) {
    if (timeout.aborted)
      throw new ApiError(0, 'TIMEOUT', 'Tardó demasiado en responder. Revisá la señal y probá de nuevo.');
    if (signal?.aborted) throw e;
    throw new ApiError(0, 'NETWORK', 'No hay conexión. Revisá la señal y probá de nuevo.');
  }

  if (res.status === 401 && typeof window !== 'undefined' && window.location.pathname !== '/login') {
    const next = window.location.pathname + window.location.search;
    // vencida: el login avisa por qué volvió a pedir los datos.
    window.location.assign(`/login?next=${encodeURIComponent(next)}&vencida=1`);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.code ?? 'UNKNOWN', body.message ?? 'Algo salió mal. Probá de nuevo.');
  }
  if (res.status === 204) return undefined as T;
  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError(res.status, 'BAD_RESPONSE', 'Algo salió mal. Probá de nuevo en un rato.');
  }
}
