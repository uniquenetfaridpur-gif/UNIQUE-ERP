import { auth } from './firebase';

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = endpoint.startsWith('/') ? `/api${endpoint}` : `/api/${endpoint}`;
  
  let authHeader: Record<string, string> = {};
  try {
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken();
      if (token) {
        authHeader = { Authorization: `Bearer ${token}` };
      }
    }
  } catch (e) {
    // Ignore token acquisition failure for offline/fallback mode
  }

  const headers = {
    'Content-Type': 'application/json',
    ...authHeader,
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error || `HTTP error! status: ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

