// Thin API client. All calls go to our own backend (never Emergent directly).
// Fails gracefully: network errors never throw to callers that use `safe`.
const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

export interface ApiOpts {
  method?: string;
  body?: any;
  token?: string | null;
}

export async function api<T = any>(path: string, opts: ApiOpts = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  const res = await fetch(`${BASE}/api${path}`, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!res.ok) {
    const err: any = new Error(`API ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

/** Never-throwing variant for non-critical / offline-tolerant calls. */
export async function safe<T = any>(path: string, opts: ApiOpts = {}): Promise<T | null> {
  try {
    return await api<T>(path, opts);
  } catch {
    return null;
  }
}
