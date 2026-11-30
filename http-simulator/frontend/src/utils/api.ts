import type { AppSettings, RequestConfig, RequestData, ResponseData } from '../types';
import { interpolateVariables } from './variables';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function isLocalhostUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.hostname === 'localhost' || u.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

export function buildResolvedRequest(
  config: RequestConfig,
  variables: Record<string, string>
): RequestData {
  const rawUrl = interpolateVariables(config.url.trim(), variables);
  const urlObj = new URL(rawUrl);

  // Append enabled query parameters
  config.params
    .filter(p => p.enabled && p.key.trim())
    .forEach(p => {
      urlObj.searchParams.append(
        interpolateVariables(p.key.trim(), variables),
        interpolateVariables(p.value, variables)
      );
    });

  // Build headers
  const headers: Record<string, string> = {};
  config.headers
    .filter(h => h.enabled && h.key.trim())
    .forEach(h => {
      headers[interpolateVariables(h.key.trim(), variables)] = interpolateVariables(
        h.value,
        variables
      );
    });

  // Apply authentication
  const { auth } = config;
  if (auth.type === 'bearer' && auth.bearerToken.trim()) {
    headers['Authorization'] = `Bearer ${interpolateVariables(auth.bearerToken.trim(), variables)}`;
  } else if (auth.type === 'basic' && (auth.username || auth.password)) {
    const user = interpolateVariables(auth.username, variables);
    const pass = interpolateVariables(auth.password, variables);
    headers['Authorization'] = `Basic ${btoa(`${user}:${pass}`)}`;
  } else if (auth.type === 'apikey' && auth.apiKeyName.trim() && auth.apiKeyValue.trim()) {
    const keyName = interpolateVariables(auth.apiKeyName.trim(), variables);
    const keyVal = interpolateVariables(auth.apiKeyValue.trim(), variables);
    if (auth.apiKeyIn === 'query') {
      urlObj.searchParams.set(keyName, keyVal);
    } else {
      headers[keyName] = keyVal;
    }
  }

  const supportsBody =
    config.method === 'POST' || config.method === 'PUT' || config.method === 'PATCH';
  const body = supportsBody ? interpolateVariables(config.body, variables) : '';

  if (body.trim() && !Object.keys(headers).some(k => k.toLowerCase() === 'content-type')) {
    headers['Content-Type'] = 'application/json';
  }

  return {
    method: config.method,
    url: urlObj.toString(),
    headers,
    body
  };
}

export async function executeHttpRequest(
  requestData: RequestData,
  settings: AppSettings,
  signal?: AbortSignal
): Promise<ResponseData> {
  const startTime = performance.now();
  const timestamp = new Date().toISOString();

  const shouldUseProxy =
    settings.useProxyForExternal && !isLocalhostUrl(requestData.url);

  if (shouldUseProxy) {
    const proxyRes = await fetch(`${API_BASE_URL}/api/proxy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        method: requestData.method,
        url: requestData.url,
        headers: requestData.headers,
        body: requestData.body || undefined,
        timeoutMs: settings.timeoutMs
      }),
      signal
    });

    const data = await proxyRes.json();
    if (!proxyRes.ok) {
      throw new Error(data.message || data.error || `Proxy error (${proxyRes.status})`);
    }

    let formattedBody = data.body || '';
    const ct = data.headers?.['content-type'] || '';
    if (ct.includes('application/json') && formattedBody.trim()) {
      try {
        formattedBody = JSON.stringify(JSON.parse(formattedBody), null, 2);
      } catch {
        // keep raw text
      }
    }

    return {
      status: data.status,
      statusText: data.statusText || '',
      headers: data.headers || {},
      body: formattedBody,
      responseTime: data.responseTime,
      size: data.size,
      timestamp,
      proxied: true
    };
  }

  // Direct browser fetch()
  const fetchOptions: RequestInit = {
    method: requestData.method,
    headers: requestData.headers,
    signal
  };

  if (
    requestData.body &&
    (requestData.method === 'POST' ||
      requestData.method === 'PUT' ||
      requestData.method === 'PATCH')
  ) {
    fetchOptions.body = requestData.body;
  }

  try {
    const response = await fetch(requestData.url, fetchOptions);
    const responseTime = Math.max(1, Math.round(performance.now() - startTime));

    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    const rawText = await response.text();
    let responseBody = rawText;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json') && rawText.trim()) {
      try {
        responseBody = JSON.stringify(JSON.parse(rawText), null, 2);
      } catch {
        responseBody = rawText;
      }
    }

    return {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      body: responseBody,
      responseTime,
      size: new Blob([rawText]).size,
      timestamp,
      proxied: false
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request cancelled or timed out.');
    }
    const msg = err instanceof Error ? err.message : 'Network error';
    if (!isLocalhostUrl(requestData.url)) {
      throw new Error(
        `${msg}. If this external API blocks browser CORS, enable "External API Proxy" in Settings.`
      );
    }
    throw new Error(`${msg}. Ensure the Express backend is running at ${API_BASE_URL}.`);
  }
}

export async function checkServerHealth(): Promise<{ ok: boolean; latency?: number }> {
  const start = performance.now();
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    const latency = Math.max(1, Math.round(performance.now() - start));
    return { ok: response.ok, latency };
  } catch {
    return { ok: false };
  }
}
