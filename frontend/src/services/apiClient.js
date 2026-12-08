const STORAGE_KEY = 'bdl_api_base_url';

export const getDefaultBaseUrl = () => {
  return import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
};

export const getStoredBaseUrl = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) || getDefaultBaseUrl();
  } catch {
    return getDefaultBaseUrl();
  }
};

export const setStoredBaseUrl = (url) => {
  const cleaned = url.trim().replace(/\/+$/, '');
  try {
    localStorage.setItem(STORAGE_KEY, cleaned);
  } catch {
    // ignore storage errors
  }
  return cleaned;
};

/**
 * Executes a real HTTP request against the Express backend and measures response time.
 */
export async function executeApiRequest({
  baseUrl,
  method = 'GET',
  endpoint = '/api/health',
  body = null,
}) {
  const normalizedBase = (baseUrl || getStoredBaseUrl()).replace(/\/+$/, '');
  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const fullUrl = `${normalizedBase}${normalizedPath}`;

  const options = {
    method,
    headers: {
      Accept: 'application/json',
    },
  };

  if (body !== null && body !== undefined && ['POST', 'PUT', 'PATCH'].includes(method)) {
    options.headers['Content-Type'] = 'application/json';
    options.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  const startTime = performance.now();

  try {
    const response = await fetch(fullUrl, options);
    const durationMs = Math.round(performance.now() - startTime);

    const contentType = response.headers.get('content-type') || '';
    let parsedData = null;
    const rawText = await response.text();

    if (rawText) {
      if (contentType.includes('application/json')) {
        try {
          parsedData = JSON.parse(rawText);
        } catch {
          parsedData = { raw: rawText };
        }
      } else {
        try {
          parsedData = JSON.parse(rawText);
        } catch {
          parsedData = { raw: rawText };
        }
      }
    }

    return {
      ok: response.ok,
      networkError: false,
      status: response.status,
      statusText: response.statusText,
      durationMs,
      url: fullUrl,
      data: parsedData,
      error: response.ok
        ? null
        : parsedData?.message || `HTTP ${response.status} ${response.statusText}`,
    };
  } catch (err) {
    const durationMs = Math.round(performance.now() - startTime);
    return {
      ok: false,
      networkError: true,
      status: 0,
      statusText: 'Network Error',
      durationMs,
      url: fullUrl,
      data: null,
      error:
        err?.message === 'Failed to fetch'
          ? `Unable to reach backend at ${normalizedBase}. Verify the server is running and CORS allows this origin.`
          : err?.message || 'Network request failed',
    };
  }
}
