export const DEFAULT_ALLOWED_HOSTS = new Set([
  "earthquake.usgs.gov",
  "eonet.gsfc.nasa.gov",
  "firms.modaps.eosdis.nasa.gov",
  "api.open-meteo.com",
  "geocoding-api.open-meteo.com",
  "archive-api.open-meteo.com",
  "www.nhc.noaa.gov",
]);

export class ProviderHostError extends Error {
  constructor(hostname: string) {
    super(`Blocked request to non-allowlisted host: ${hostname}`);
    this.name = "ProviderHostError";
  }
}

export class ProviderHttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly url: string
  ) {
    super(`HTTP ${status} from ${url}`);
    this.name = "ProviderHttpError";
  }
}

export interface FetchRetryOptions {
  timeoutMs?: number;
  retries?: number;
  baseDelayMs?: number;
  allowedHosts?: Set<string>;
  headers?: Record<string, string>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function assertAllowedUrl(
  rawUrl: string,
  allowedHosts: Set<string> = DEFAULT_ALLOWED_HOSTS
): URL {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new ProviderHostError(parsed.protocol);
  }
  if (!allowedHosts.has(parsed.hostname)) {
    throw new ProviderHostError(parsed.hostname);
  }
  return parsed;
}

export async function fetchWithRetry(
  rawUrl: string,
  options: FetchRetryOptions = {}
): Promise<Response> {
  const {
    timeoutMs = 10_000,
    retries = 2,
    baseDelayMs = 250,
    allowedHosts = DEFAULT_ALLOWED_HOSTS,
    headers,
  } = options;

  const url = assertAllowedUrl(rawUrl, allowedHosts);

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url.toString(), {
        signal: controller.signal,
        headers: {
          "User-Agent": "GeoIntel/1.0 (+https://geointel.app)",
          ...headers,
        },
        cache: "no-store",
      });

      clearTimeout(timer);

      if (response.ok) {
        return response;
      }

      // Only retry 5xx or 429; 4xx client errors fail immediately.
      if (response.status < 500 && response.status !== 429) {
        throw new ProviderHttpError(response.status, url.toString());
      }

      lastError = new ProviderHttpError(response.status, url.toString());
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof ProviderHttpError && err.status < 500 && err.status !== 429) {
        throw err;
      }
      lastError = err;
    }

    if (attempt < retries) {
      await sleep(baseDelayMs * Math.pow(2, attempt));
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Failed to fetch ${url.toString()}`);
}
