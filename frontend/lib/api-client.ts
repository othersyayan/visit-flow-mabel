const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3030';
const TOKEN_STORAGE_KEY = 'visitflow_access_token';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { requireAuth?: boolean } = {},
): Promise<T> {
  const { requireAuth = true, headers, ...rest } = options;
  const authHeaders: Record<string, string> = {};

  if (requireAuth) {
    const token = getStoredToken();
    if (token) {
      authHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...(headers as Record<string, string> | undefined),
    },
  });

  if (!response.ok) {
    let message = `Request gagal (${response.status})`;
    try {
      const errorBody = await response.json();
      if (Array.isArray(errorBody.message)) {
        message = errorBody.message.join(', ');
      } else if (typeof errorBody.message === 'string') {
        message = errorBody.message;
      }
    } catch {
      message = response.statusText || `Request gagal (${response.status})`;
    }

    throw new ApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}
