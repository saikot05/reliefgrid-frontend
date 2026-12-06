const BASE_URL = process.env['NEXT_PUBLIC_API_URL'] ?? '/api/v1';

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setOnUnauthorized(handler: (() => void) | null): void {
  onUnauthorizedHandler = handler;
}

export type FetchOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  skipAuthRefresh?: boolean;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function extractErrorMessage(
  status: number,
  statusText: string,
  body: unknown,
): string {
  if (body && typeof body === 'object' && 'message' in body) {
    const msg = (body as Record<string, unknown>)['message'];
    if (typeof msg === 'string' && msg.length > 0) {
      return msg;
    }
    if (Array.isArray(msg) && msg.length > 0) {
      return msg.join(', ');
    }
  }
  return statusText || `Request failed with status ${status}`;
}

async function performRefresh(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        setAccessToken(null);
        return null;
      }

      const data = (await response.json()) as { accessToken?: string };
      const nextToken = data.accessToken ?? null;
      setAccessToken(nextToken);
      return nextToken;
    } catch {
      setAccessToken(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function refreshAccessToken(): Promise<string | null> {
  return performRefresh();
}

export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { body, headers, skipAuthRefresh = false, ...rest } = options;

  const buildHeaders = (token: string | null): Record<string, string> => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string> | undefined),
  });

  const makeRequest = (token: string | null) =>
    fetch(`${BASE_URL}${path}`, {
      ...rest,
      credentials: 'include',
      headers: buildHeaders(token),
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

  let response = await makeRequest(accessToken);

  const isAuthEndpoint =
    path.startsWith('/auth/login') ||
    path.startsWith('/auth/register') ||
    path.startsWith('/auth/refresh');

  if (response.status === 401 && !skipAuthRefresh && !isAuthEndpoint) {
    const newToken = await performRefresh();
    if (newToken) {
      response = await makeRequest(newToken);
    } else {
      setAccessToken(null);
      onUnauthorizedHandler?.();
      if (
        typeof window !== 'undefined' &&
        !window.location.pathname.startsWith('/login') &&
        !window.location.pathname.startsWith('/register')
      ) {
        window.location.href = '/login';
      }
    }
  }

  if (!response.ok) {
    let errorBody: unknown;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = await response.text();
    }
    const message = extractErrorMessage(
      response.status,
      response.statusText,
      errorBody,
    );
    throw new ApiError(response.status, message, errorBody);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
