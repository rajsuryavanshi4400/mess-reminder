import { setAuthTokenGetter } from "@workspace/api-client-react";

let _getToken: (() => Promise<string | null>) | null = null;

/** Called once from App.tsx to register Clerk's getToken */
export function initAuthFetch(getToken: () => Promise<string | null>) {
  _getToken = getToken;
  setAuthTokenGetter(getToken);
}

/**
 * Authenticated fetch — attaches Clerk Bearer token to every request.
 * Use this for any direct fetch("/api/...") calls.
 */
export async function authFetch(
  input: RequestInfo | URL,
  options: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(options.headers);

  if (_getToken && !headers.has("authorization")) {
    const token = await _getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    } else if (typeof window !== "undefined" && window.location.hostname === "localhost") {
      console.debug("authFetch: no auth token available for request", input, token);
    }
  }

  return fetch(input, {
    ...options,
    headers,
    credentials: options.credentials ?? "include",
  });
}
