import { env } from '@/config/env';
import { useSession } from '../session';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

type Opts = { body?: unknown; query?: Record<string, string | number | undefined | null> };

/**
 * One place for base URL, auth header and error mapping.
 * TODO (backend): add refresh-token handling on 401 before signing the user out.
 */
export async function request<T>(
  method: string,
  path: string,
  { body, query }: Opts = {},
): Promise<T> {
  const qs = query
    ? '?' +
      Object.entries(query)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';
  const token = useSession.getState().session?.token;
  let res: Response;
  try {
    res = await fetch(`${env.apiUrl}${path}${qs === '?' ? '' : qs}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Network error. Check your connection.');
  }
  if (res.status === 401 && token) useSession.getState().setSession(null);
  if (!res.ok) {
    let message = res.statusText;
    try {
      const data = (await res.json()) as { detail?: string };
      if (typeof data.detail === 'string') message = data.detail;
    } catch {
      /* keep statusText */
    }
    throw new ApiError(res.status, message);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}
