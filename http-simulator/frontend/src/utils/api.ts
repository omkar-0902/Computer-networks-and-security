import type { RequestData, ResponseData } from '../types';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function sendRequest(requestData: RequestData): Promise<ResponseData> {
  const startTime = performance.now();
  const timestamp = new Date().toISOString();

  const { method, url, headers, body } = requestData;
  const cleanHeaders: Record<string, string> = {};

  Object.entries(headers).forEach(([key, value]) => {
    const trimmedKey = key.trim();
    if (trimmedKey && value !== undefined) {
      cleanHeaders[trimmedKey] = value;
    }
  });

  const hasBody = Boolean(body && (method === 'POST' || method === 'PUT'));
  if (hasBody && !Object.keys(cleanHeaders).some(k => k.toLowerCase() === 'content-type')) {
    cleanHeaders['Content-Type'] = 'application/json';
  }

  const fetchOptions: RequestInit = {
    method,
    headers: cleanHeaders
  };

  if (hasBody) {
    fetchOptions.body = body;
  }

  try {
    const response = await fetch(url, fetchOptions);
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

    const size = new Blob([rawText]).size;

    return {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      body: responseBody,
      responseTime,
      size,
      timestamp
    };
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? `${error.message}. Ensure the Express backend is running at ${API_BASE_URL}.`
        : 'Network error occurred while contacting the server.'
    );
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
