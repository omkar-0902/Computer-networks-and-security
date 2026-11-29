import type { HttpMethod } from '../types';

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function formatJson(json: string): string {
  try {
    const parsed = JSON.parse(json);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return json;
  }
}

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidJson(json: string): boolean {
  try {
    JSON.parse(json);
    return true;
  } catch {
    return false;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function formatTimestamp(date: Date = new Date()): string {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

export function getStatusColor(status: number): string {
  if (status >= 200 && status < 300) return 'text-emerald-400';
  if (status >= 300 && status < 400) return 'text-sky-400';
  if (status >= 400 && status < 500) return 'text-amber-400';
  if (status >= 500) return 'text-rose-400';
  return 'text-slate-400';
}

export function getStatusBgColor(status: number): string {
  if (status >= 200 && status < 300) return 'bg-emerald-500/10 border-emerald-500/25';
  if (status >= 300 && status < 400) return 'bg-sky-500/10 border-sky-500/25';
  if (status >= 400 && status < 500) return 'bg-amber-500/10 border-amber-500/25';
  if (status >= 500) return 'bg-rose-500/10 border-rose-500/25';
  return 'bg-slate-500/10 border-slate-500/25';
}

export function getStatusBadgeClasses(status: number): string {
  if (status >= 200 && status < 300) return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  if (status >= 300 && status < 400) return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  if (status >= 400 && status < 500) return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  if (status >= 500) return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
  return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
}

export function getMethodColor(method: string): string {
  switch (method.toUpperCase()) {
    case 'GET':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
    case 'POST':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'PUT':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'DELETE':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    default:
      return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
  }
}

export const METHOD_EXPLANATIONS: Record<HttpMethod, string> = {
  GET: 'GET retrieves a representation of a resource from the server without modifying server state.',
  POST: 'POST submits a payload to the server, typically to create a new resource and return 201 Created.',
  PUT: 'PUT sends a full replacement payload to update an existing resource at a known URI.',
  DELETE: 'DELETE instructs the server to remove the target resource identified by the URL.'
};

export function getStatusExplanation(status: number): string {
  switch (status) {
    case 200:
      return '200 OK — The request succeeded and the server returned the requested data.';
    case 201:
      return '201 Created — The request succeeded and a new resource was created on the server.';
    case 204:
      return '204 No Content — The request succeeded with no response body to return.';
    case 400:
      return '400 Bad Request — The server rejected the request due to invalid JSON syntax or missing required fields.';
    case 401:
      return '401 Unauthorized — Authentication credentials are missing or invalid.';
    case 403:
      return '403 Forbidden — The server understood the request but refuses to authorize it.';
    case 404:
      return '404 Not Found — The server could not find the requested resource or route.';
    case 500:
      return '500 Internal Server Error — The server encountered an unexpected error while processing the request.';
    default:
      if (status >= 200 && status < 300) return `${status} — The server processed the request successfully.`;
      if (status >= 400 && status < 500) return `${status} — Client error: verify the URL, method, headers, or body.`;
      if (status >= 500) return `${status} — Server error: the backend failed to fulfill the request.`;
      return `HTTP status ${status} received from server.`;
  }
}

const BROWSER_CONTROLLED_HEADERS = new Set([
  'host',
  'user-agent',
  'origin',
  'referer',
  'connection',
  'content-length',
  'accept-encoding',
  'sec-fetch-mode',
  'sec-fetch-site',
  'sec-fetch-dest'
]);

export function isBrowserControlledHeader(headerName: string): boolean {
  return BROWSER_CONTROLLED_HEADERS.has(headerName.trim().toLowerCase());
}

export function getUrlPath(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}` || '/';
  } catch {
    return url;
  }
}
