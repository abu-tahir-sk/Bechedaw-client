import { authClient } from "./auth-client";

/**
 * Base URL of the Express API server.
 * When the configured URL is a local one (localhost / 127.0.0.1) and the app
 * was opened through 127.0.0.1 or a LAN/tunnel IP, derive the API host from
 * the page so non-localhost devices can reach the API too.
 */
function resolveApiUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  if (typeof window === "undefined") return configured;
  try {
    const url = new URL(configured);
    const cfgLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (cfgLocal) {
      return `${url.protocol}//${window.location.hostname}:${url.port || "5000"}`;
    }
  } catch {
    /* keep configured value */
  }
  return configured;
}

export const API_URL = resolveApiUrl();

type CachedToken = { token: string; at: number };
let cached: CachedToken | null = null;
let inFlightToken: Promise<string | null> | null = null;
const TOKEN_TTL = 9 * 60 * 1000; // JWTs live 7 days; refresh every 9 minutes

/** Returns a BetterAuth JWT for the Express API (cached in memory, deduplicated). */
export async function getToken(force = false): Promise<string | null> {
  if (!force && cached && Date.now() - cached.at < TOKEN_TTL) return cached.token;
  if (!force && inFlightToken) return inFlightToken;

  inFlightToken = (async () => {
    try {
      const { data } = await authClient.token();
      if (data?.token) {
        cached = { token: data.token, at: Date.now() };
        return data.token;
      }
    } catch {
      /* not signed in */
    }
    cached = null;
    return null;
  })().finally(() => {
    inFlightToken = null;
  });

  return inFlightToken;
}

export function clearToken() {
  cached = null;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** FormData for uploads (sets no JSON content-type). */
  formData?: FormData;
  auth?: boolean;
  cache?: RequestCache;
  signal?: AbortSignal;
};

/**
 * Universal API helper: prefixes the Express server URL, attaches the JWT for
 * protected routes, unwraps the `{ success, data }` envelope and normalises errors.
 */
export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", body, formData, auth = true, cache, signal } = options;

  const headers: Record<string, string> = {};
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let payload: BodyInit | undefined;
  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const doFetch = () =>
    fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: payload,
      cache,
      signal,
      credentials: "include",
    });

  let res = await doFetch();

  // One retry with a freshly minted token (handles expired/cleared caches).
  if (res.status === 401 && auth) {
    clearToken();
    const token = await getToken(true);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      res = await doFetch();
    }
  }

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON error body */
  }

  if (!res.ok) {
    throw new ApiError(
      json?.message || `Request failed (${res.status})`,
      res.status,
      json?.details
    );
  }

  return (json && typeof json === "object" && "data" in json ? json.data : json) as T;
}

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_CLIENT_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Uploads an image to /api/uploads after client-side validation and returns its URL. */
export async function uploadFile(file: File, multiple = false): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Only JPG, PNG, WEBP, GIF, or AVIF images are allowed");
  }
  if (file.size <= 0) {
    throw new Error("Selected image file is empty");
  }
  if (file.size > MAX_CLIENT_UPLOAD_BYTES) {
    throw new Error(`${file.name} exceeds the 5 MB upload limit`);
  }

  const fd = new FormData();
  fd.append(multiple ? "files" : "file", file);
  const result = await api<{ url: string } | { url: string }[]>(
    multiple ? "/api/uploads/multiple" : "/api/uploads",
    { method: "POST", formData: fd }
  );
  const url = Array.isArray(result) ? result[0]?.url ?? "" : result.url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Invalid protocol");
    }
    return parsed.toString();
  } catch {
    throw new Error("Upload succeeded but returned an invalid image URL");
  }
}
